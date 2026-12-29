import ExpoModulesCore
import MLKitTranslate

public class TraductorModule: Module {
  public func definition() -> ModuleDefinition {
    Name("Traductor")

    AsyncFunction("traducir") { (textos: [String], origen: String, destino: String, promise: Promise) in
      let o = TranslateLanguage(rawValue: origen)
      let d = TranslateLanguage(rawValue: destino)
      let disponibles = TranslateLanguage.allLanguages()
      guard disponibles.contains(o), disponibles.contains(d) else {
        promise.reject("IDIOMA", "Idioma no disponible para traducir")
        return
      }
      let traductor = Translator.translator(options: TranslatorOptions(sourceLanguage: o, targetLanguage: d))
      let condiciones = ModelDownloadConditions(allowsCellularAccess: true, allowsBackgroundDownloading: true)
      traductor.downloadModelIfNeeded(with: condiciones) { error in
        if let error = error {
          promise.reject("TRADUCCION", error.localizedDescription)
          return
        }
        var resultado = textos
        var fallo: Error?
        let grupo = DispatchGroup()
        for (i, texto) in textos.enumerated() {
          grupo.enter()
          traductor.translate(texto) { traducido, error in
            if let error = error { fallo = error } else if let traducido = traducido { resultado[i] = traducido }
            grupo.leave()
          }
        }
        grupo.notify(queue: .main) {
          // Mantiene vivo el traductor hasta terminar.
          _ = traductor
          if let fallo = fallo { promise.reject("TRADUCCION", fallo.localizedDescription) } else { promise.resolve(resultado) }
        }
      }
    }
  }
}
