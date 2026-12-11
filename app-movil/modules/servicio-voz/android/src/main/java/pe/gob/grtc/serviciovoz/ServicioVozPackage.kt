package pe.gob.grtc.serviciovoz

import android.app.Application
import android.content.Context
import android.util.Log
import com.livekit.reactnative.LiveKitReactNative
import com.livekit.reactnative.audio.AudioType
import expo.modules.core.interfaces.ApplicationLifecycleListener
import expo.modules.core.interfaces.Package

class ServicioVozPackage : Package {
  override fun createApplicationLifecycleListeners(context: Context): List<ApplicationLifecycleListener> =
    listOf(
      object : ApplicationLifecycleListener {
        override fun onCreate(application: Application) {
          try {
            LiveKitReactNative.setup(application, AudioType.CommunicationAudioType())
          } catch (e: Exception) {
            Log.w("ServicioVoz", "No se pudo inicializar LiveKit", e)
          }
        }
      },
    )
}
