package pe.gob.grtc.serviciovoz

import android.Manifest
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.graphics.drawable.Icon
import android.net.wifi.WifiManager
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import android.util.Log

class ServicioVozService : Service() {

  private var wakeLock: PowerManager.WakeLock? = null
  private var wifiLock: WifiManager.WifiLock? = null

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onCreate() {
    super.onCreate()
    instancia = this
  }

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    if (intent?.action == ACCION_HABLAR) {
      alAccionHablar?.invoke()
      return START_STICKY
    }
    titulo = intent?.getStringExtra(EXTRA_TITULO) ?: titulo
    texto = intent?.getStringExtra(EXTRA_TEXTO) ?: texto
    hablando = intent?.getBooleanExtra(EXTRA_HABLANDO, false) ?: hablando
    crearCanal()
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        startForeground(ID_NOTIFICACION, construirNotificacion(), tiposServicio())
      } else {
        startForeground(ID_NOTIFICACION, construirNotificacion())
      }
    } catch (e: Exception) {
      Log.w(TAG, "No se pudo iniciar el servicio en primer plano", e)
      stopSelf()
      return START_NOT_STICKY
    }
    adquirirBloqueos()
    return START_STICKY
  }

  override fun onDestroy() {
    liberarBloqueos()
    if (instancia === this) instancia = null
    super.onDestroy()
  }

  fun actualizar(nuevoTitulo: String, nuevoTexto: String, estaHablando: Boolean) {
    titulo = nuevoTitulo
    texto = nuevoTexto
    hablando = estaHablando
    getSystemService(NotificationManager::class.java).notify(ID_NOTIFICACION, construirNotificacion())
  }

  private fun tiposServicio(): Int {
    var tipos = ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
    val microfono = checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED
    if (microfono && Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      tipos = tipos or ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE
    }
    return tipos
  }

  private fun crearCanal() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val gestor = getSystemService(NotificationManager::class.java)
    if (gestor.getNotificationChannel(ID_CANAL) != null) return
    val canal = NotificationChannel(ID_CANAL, "Servicio de voz activo", NotificationManager.IMPORTANCE_LOW).apply {
      description = "Mantiene la conexión con los canales de voz"
      setShowBadge(false)
      setSound(null, null)
      enableVibration(false)
      lockscreenVisibility = Notification.VISIBILITY_PUBLIC
    }
    gestor.createNotificationChannel(canal)
  }

  private fun construirNotificacion(): Notification {
    val abrirApp = packageManager.getLaunchIntentForPackage(packageName)?.let {
      PendingIntent.getActivity(this, 0, it, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    }
    val intentHablar = Intent(this, ServicioVozService::class.java).setAction(ACCION_HABLAR)
    val pendienteHablar = PendingIntent.getService(
      this, 1, intentHablar, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
    val icono = Icon.createWithResource(this, applicationInfo.icon)
    val accion = Notification.Action.Builder(
      icono,
      if (hablando) "Dejar de hablar" else "Hablar",
      pendienteHablar,
    ).build()

    val constructor = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      Notification.Builder(this, ID_CANAL)
    } else {
      @Suppress("DEPRECATION")
      Notification.Builder(this)
    }
    return constructor
      .setContentTitle(titulo)
      .setContentText(texto)
      .setSmallIcon(applicationInfo.icon)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setVisibility(Notification.VISIBILITY_PUBLIC)
      .setContentIntent(abrirApp)
      .addAction(accion)
      .build()
  }

  private fun adquirirBloqueos() {
    if (wakeLock == null) {
      val energia = getSystemService(POWER_SERVICE) as PowerManager
      wakeLock = energia.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "comunicador:voz").apply {
        setReferenceCounted(false)
        acquire()
      }
    }
    if (wifiLock == null) {
      val wifi = applicationContext.getSystemService(WIFI_SERVICE) as WifiManager
      val modo = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        WifiManager.WIFI_MODE_FULL_LOW_LATENCY
      } else {
        @Suppress("DEPRECATION")
        WifiManager.WIFI_MODE_FULL_HIGH_PERF
      }
      wifiLock = wifi.createWifiLock(modo, "comunicador:voz").apply {
        setReferenceCounted(false)
        acquire()
      }
    }
  }

  private fun liberarBloqueos() {
    wakeLock?.takeIf { it.isHeld }?.release()
    wakeLock = null
    wifiLock?.takeIf { it.isHeld }?.release()
    wifiLock = null
  }

  companion object {
    const val EXTRA_TITULO = "titulo"
    const val EXTRA_TEXTO = "texto"
    const val EXTRA_HABLANDO = "hablando"
    const val ACCION_HABLAR = "pe.gob.grtc.serviciovoz.HABLAR"
    private const val ID_CANAL = "servicio-voz"
    private const val ID_NOTIFICACION = 1001
    private const val TAG = "ServicioVoz"

    @Volatile var instancia: ServicioVozService? = null
    @Volatile var alAccionHablar: (() -> Unit)? = null

    private var titulo = "Comunicador GRTC-LL conectado"
    private var texto = "Escuchando canales"
    private var hablando = false
  }
}
