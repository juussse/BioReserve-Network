import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { Campo } from '../componentes/formulario';
import { Boton } from '../componentes/ui';
import { color } from '../lib/tema';
import { useAdmin } from './AdminContexto';
import { activarAdministrador, cambiarTemporal, entrar, ErrorCuenta, type Persona, USUARIO_ADMIN } from './cuentas';

type Paso = 'entrar' | 'recuperar' | 'cambiar';

const TEXTOS: Record<Paso, { titulo: string; texto: string; boton: string }> = {
  entrar: { titulo: 'Entrar', texto: 'Solo para personal de la reserva. Si eres empleado y no tienes usuario, pídeselo al administrador.', boton: 'Entrar' },
  recuperar: { titulo: 'Recuperar acceso', texto: 'Para el administrador: usa la clave inicial que guardaste. Los empleados piden una contraseña nueva al administrador.', boton: 'Cambiar contraseña' },
  cambiar: { titulo: 'Elige tu contraseña', texto: 'Será tu contraseña en este teléfono. Nadie más podrá verla.', boton: 'Guardar y entrar' },
};

export function Acceso() {
  const { abrirSesion } = useAdmin();
  const [paso, setPaso] = useState<Paso>('entrar');
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [repetida, setRepetida] = useState('');
  const [codigo, setCodigo] = useState('');
  const [pendiente, setPendiente] = useState<{ persona: Persona; temporal: string } | null>(null);
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  const ir = (p: Paso) => { setPaso(p); setClave(''); setRepetida(''); setError(''); };

  const pasos: Record<Paso, () => Promise<void>> = {
    entrar: async () => {
      const r = await entrar(usuario, clave);
      if (!r.ok) return setError(r.espera ? `Demasiados intentos. Espera ${r.espera} segundos.` : 'Usuario o contraseña incorrectos.');
      if (!r.temporal) return abrirSesion(r.persona);
      setPendiente({ persona: r.persona, temporal: clave });
      ir('cambiar');
    },
    recuperar: async () => {
      await activarAdministrador(codigo, clave);
      setUsuario(USUARIO_ADMIN);
      ir('entrar');
    },
    cambiar: async () => { await cambiarTemporal(pendiente!.persona.id, pendiente!.temporal, clave); abrirSesion(pendiente!.persona); },
  };

  const continuar = async () => {
    if (ocupado) return;
    setError('');
    if (paso !== 'entrar' && clave !== repetida) return setError('Las contraseñas no son iguales.');
    setOcupado(true);
    try {
      await pasos[paso]();
    } catch (x) {
      setError(x instanceof ErrorCuenta ? x.message : 'No se pudo guardar el acceso en este teléfono.');
    } finally {
      setOcupado(false);
    }
  };

  const t = TEXTOS[paso];
  const nueva = paso !== 'entrar';
  return (
    <ScrollView contentContainerStyle={e.pagina} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <Text style={e.titulo} accessibilityRole="header">{t.titulo}</Text>
      <Text style={e.texto}>{t.texto}</Text>
      {paso === 'entrar' ? <Campo etiqueta="Usuario" value={usuario} onChangeText={setUsuario} autoCapitalize="none" autoCorrect={false} autoComplete="username" maxLength={20} /> : null}
      {paso === 'recuperar' ? <Campo etiqueta="Clave inicial" value={codigo} onChangeText={setCodigo} autoCapitalize="characters" autoCorrect={false} maxLength={24} /> : null}
      <Campo etiqueta={paso === 'entrar' ? 'Contraseña' : 'Contraseña nueva'} value={clave} onChangeText={setClave} secureTextEntry autoCapitalize="none" autoComplete={nueva ? 'new-password' : 'current-password'} onSubmitEditing={nueva ? undefined : continuar} />
      {nueva ? <Campo etiqueta="Repite la contraseña" value={repetida} onChangeText={setRepetida} secureTextEntry autoCapitalize="none" autoComplete="new-password" onSubmitEditing={continuar} /> : null}
      {error ? <Text style={e.error} accessibilityLiveRegion="assertive">{error}</Text> : null}
      <Boton texto={t.boton} onPress={continuar} />
      {paso !== 'cambiar' ? (
        <Pressable accessibilityRole="button" style={e.enlace} onPress={() => { setCodigo(''); ir(paso === 'entrar' ? 'recuperar' : 'entrar'); }}>
          <Text style={e.enlaceTexto}>{paso === 'entrar' ? 'Olvidé la contraseña' : 'Volver a entrar'}</Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

const e = StyleSheet.create({
  pagina: { padding: 20, gap: 16 },
  titulo: { fontSize: 26, fontWeight: '800', color: color.bosque },
  texto: { fontSize: 16, lineHeight: 24, color: color.tinta },
  error: { fontSize: 15, fontWeight: '600', color: '#B3361F' },
  enlace: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  enlaceTexto: { fontSize: 16, fontWeight: '700', color: color.bosque },
});
