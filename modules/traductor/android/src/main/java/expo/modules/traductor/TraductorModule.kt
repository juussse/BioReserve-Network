package expo.modules.traductor

import com.google.android.gms.tasks.Tasks
import com.google.mlkit.common.model.DownloadConditions
import com.google.mlkit.nl.translate.TranslateLanguage
import com.google.mlkit.nl.translate.Translation
import com.google.mlkit.nl.translate.TranslatorOptions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class TraductorModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("Traductor")

    AsyncFunction("traducir") { textos: List<String>, origen: String, destino: String, promise: Promise ->
      val o = TranslateLanguage.fromLanguageTag(origen)
      val d = TranslateLanguage.fromLanguageTag(destino)
      if (o == null || d == null) {
        promise.reject("IDIOMA", "Idioma no disponible para traducir", null)
      } else {
        val traductor = Translation.getClient(TranslatorOptions.Builder().setSourceLanguage(o).setTargetLanguage(d).build())
        traductor.downloadModelIfNeeded(DownloadConditions.Builder().build())
          .onSuccessTask { Tasks.whenAllSuccess<String>(textos.map { traductor.translate(it) }) }
          .addOnSuccessListener { r -> traductor.close(); promise.resolve(r) }
          .addOnFailureListener { e -> traductor.close(); promise.reject("TRADUCCION", e.message ?: "No se pudo traducir", e) }
      }
    }
  }
}
