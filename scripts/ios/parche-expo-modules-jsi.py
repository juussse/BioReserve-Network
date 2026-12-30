"""
Parche temporal para compilar en el Xcode 26.3 de GitHub: el compilador de Swift marca como error
"sending 'slot' risks causing data races" en expo-modules-jsi (Xcode 26.4 lo acepta). Se envuelve el
puntero en una caja marcada como enviable; el código ya asegura que corre en el mismo hilo.
Lo usa .github/workflows/ipa.yml. Quitar cuando GitHub tenga Xcode 26.4.
"""
import pathlib, sys
p = pathlib.Path('node_modules/expo-modules-jsi/apple/Sources/ExpoModulesJSI/Runtime/Values/JavaScriptObject.swift')
s = p.read_text()
viejo = """    try runtime._withUnsafeGuaranteedRef { runtime in
      try JavaScriptActor.assumeIsolated {
        try encode(JavaScriptValue.Slot(slot), runtime)
      }
    }"""
nuevo = """    let caja = CajaPunteroJSI(slot)
    try runtime._withUnsafeGuaranteedRef { runtime in
      try JavaScriptActor.assumeIsolated {
        try encode(JavaScriptValue.Slot(caja.puntero), runtime)
      }
    }"""
if 'CajaPunteroJSI' in s:
    print('ya estaba parchado'); sys.exit(0)
if viejo not in s:
    print('no se encontró el código a parchar (quizá Expo ya lo corrigió)'); sys.exit(0)
s = s.replace(viejo, nuevo) + """

/// Parche de BioReserve Network (ver scripts/ios/parche-expo-modules-jsi.py).
private struct CajaPunteroJSI: @unchecked Sendable {
  let puntero: UnsafeMutablePointer<facebook.jsi.Value>
  init(_ p: UnsafeMutablePointer<facebook.jsi.Value>) { puntero = p }
}
"""
p.write_text(s)
print('parche aplicado')
