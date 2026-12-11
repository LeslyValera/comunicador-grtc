package pe.gob.grtc.serviciovoz

import android.content.Intent
import android.os.Build
import android.util.Log
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactContext
import com.facebook.react.bridge.UiThreadUtil
import com.facebook.react.jstasks.HeadlessJsTaskConfig
import com.facebook.react.jstasks.HeadlessJsTaskContext
import com.livekit.reactnative.LiveKitReactNative
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ServicioVozModule : Module() {

  private var tareaId: Int? = null

  override fun definition() = ModuleDefinition {
    Name("ServicioVoz")

    Events(EVENTO_HABLAR)

    OnCreate {
      ServicioVozService.alAccionHablar = { sendEvent(EVENTO_HABLAR, emptyMap<String, Any>()) }
    }

    Function("iniciar") { titulo: String, texto: String, hablando: Boolean ->
      val servicio = ServicioVozService.instancia
      if (servicio != null) {
        servicio.actualizar(titulo, texto, hablando)
      } else {
        appContext.reactContext?.let { contexto ->
          val intent = Intent(contexto, ServicioVozService::class.java)
            .putExtra(ServicioVozService.EXTRA_TITULO, titulo)
            .putExtra(ServicioVozService.EXTRA_TEXTO, texto)
            .putExtra(ServicioVozService.EXTRA_HABLANDO, hablando)
          try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
              contexto.startForegroundService(intent)
            } else {
              contexto.startService(intent)
            }
          } catch (e: Exception) {
            Log.w("ServicioVoz", "No se pudo iniciar el servicio", e)
          }
        }
      }
      iniciarTareaJs()
    }

    Function("detener") {
      appContext.reactContext?.let { contexto ->
        contexto.stopService(Intent(contexto, ServicioVozService::class.java))
      }
      terminarTareaJs()
    }

    Function("livekitInicializado") {
      try {
        LiveKitReactNative.audioDeviceModule
        true
      } catch (e: IllegalStateException) {
        false
      }
    }

    OnDestroy {
      ServicioVozService.alAccionHablar = null
      terminarTareaJs()
    }
  }

  private fun iniciarTareaJs() {
    val reactContext = appContext.reactContext as? ReactContext ?: return
    UiThreadUtil.runOnUiThread {
      val tareas = HeadlessJsTaskContext.getInstance(reactContext)
      val actual = tareaId
      if (actual != null && tareas.isTaskRunning(actual)) return@runOnUiThread
      tareaId = tareas.startTask(
        HeadlessJsTaskConfig(NOMBRE_TAREA, Arguments.createMap(), 0, true),
      )
    }
  }

  private fun terminarTareaJs() {
    val reactContext = appContext.reactContext as? ReactContext ?: return
    UiThreadUtil.runOnUiThread {
      val actual = tareaId ?: return@runOnUiThread
      val tareas = HeadlessJsTaskContext.getInstance(reactContext)
      if (tareas.isTaskRunning(actual)) tareas.finishTask(actual)
      tareaId = null
    }
  }

  companion object {
    const val NOMBRE_TAREA = "ServicioVozTarea"
    const val EVENTO_HABLAR = "onAccionHablar"
  }
}
