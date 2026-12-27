import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { BotonBorrar, Campo } from '../componentes/formulario';
import { Boton } from '../componentes/ui';
import { color } from '../lib/tema';
import { crearContrasena, entrar, hayContrasena, LARGO_MINIMO, olvidarContrasena } from './acceso';
import { useAdmin } from './AdminContexto';

export function Acceso() {
  const { abrirSesion, vaciar } = useAdmin();
  const [existe, setExiste] = useState<boolean | null>(null);
  const [clave, setClave] = useState('');
  const [repetida, setRepetida] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { hayContrasena().then(setExiste).catch(() => setError('No se pudo leer el acceso guardado.')); }, []);
  if (existe === null) return error ? <Text style={[e.texto, { padding: 24 }]}>{error}</Text> : null;

  const continuar = async () => {
    setError('');
    try {
      if (!existe) {
        if (clave.length < LARGO_MINIMO) return setError(`Usa al menos ${LARGO_MINIMO} caracteres.`);
        if (clave !== repetida) return setError('Las contraseñas no son iguales.');
        await crearContrasena(clave);
        return abrirSesion();
      }
      const r = await entrar(clave);
      if (r.ok) return abrirSesion();
      setError(r.espera ? `Demasiados intentos. Espera ${r.espera} segundos.` : 'Contraseña incorrecta.');
    } catch {
      setError('No se pudo guardar el acceso en este teléfono.');
    }
  };

  return (
    <ScrollView contentContainerStyle={e.pagina} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <Text style={e.titulo} accessibilityRole="header">{existe ? 'Entrar' : 'Crear acceso'}</Text>
      <Text style={e.texto}>
        {existe
          ? 'Escribe la contraseña de administrador de este teléfono.'
          : 'Esta contraseña protege las rutas que grabes en este teléfono. Funciona sin internet y nadie puede recuperarla por ti.'}
      </Text>
      <Campo etiqueta="Contraseña" value={clave} onChangeText={setClave} secureTextEntry autoCapitalize="none" autoComplete={existe ? 'current-password' : 'new-password'} onSubmitEditing={existe ? continuar : undefined} />
      {existe ? null : <Campo etiqueta="Repite la contraseña" value={repetida} onChangeText={setRepetida} secureTextEntry autoCapitalize="none" autoComplete="new-password" onSubmitEditing={continuar} />}
      {error ? <Text style={e.error} accessibilityLiveRegion="assertive">{error}</Text> : null}
      <Boton texto={existe ? 'Entrar' : 'Crear y entrar'} onPress={continuar} />
      {existe ? (
        <BotonBorrar
          texto="Olvidé la contraseña"
          confirmar="Borrar acceso y rutas de este teléfono"
          onPress={async () => { await vaciar(); await olvidarContrasena(); setExiste(false); setClave(''); setError(''); }}
        />
      ) : null}
    </ScrollView>
  );
}

const e = StyleSheet.create({
  pagina: { padding: 20, gap: 16 },
  titulo: { fontSize: 26, fontWeight: '800', color: color.bosque },
  texto: { fontSize: 16, lineHeight: 24, color: color.tinta },
  error: { fontSize: 15, fontWeight: '600', color: '#B3361F' },
});
