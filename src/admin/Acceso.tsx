import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { Campo } from '../componentes/formulario';
import { Boton } from '../componentes/ui';
import { color } from '../lib/tema';
import { useAdmin } from './AdminContexto';
import { cambiarTemporal, crearAdministrador, entrar, ErrorCuenta, hayAdministrador, type Persona, recuperarAdministrador } from './cuentas';

type Paso = 'crear' | 'entrar' | 'recuperar' | 'cambiar' | 'codigo';

const TEXTOS: Record<Paso, { titulo: string; texto: string; boton: string }> = {
  crear: { titulo: 'Crear administrador', texto: 'Este teléfono aún no tiene administrador. Solo habrá uno, y solo él podrá registrar empleados.', boton: 'Crear administrador' },
  entrar: { titulo: 'Entrar', texto: 'Si eres empleado y no tienes usuario, pídeselo al administrador.', boton: 'Entrar' },
  recuperar: { titulo: 'Recuperar acceso', texto: 'Para el administrador: usa el código que anotaste al crear la cuenta. Los empleados piden una contraseña nueva al administrador.', boton: 'Cambiar contraseña' },
  cambiar: { titulo: 'Elige tu contraseña', texto: 'Reemplaza la contraseña temporal. El administrador no podrá ver la nueva.', boton: 'Guardar y entrar' },
  codigo: { titulo: 'Anota este código', texto: 'Es la única forma de recuperar la cuenta de administrador si olvidas la contraseña. No se volverá a mostrar.', boton: 'Ya lo anoté' },
};

export function Acceso() {
  const { abrirSesion } = useAdmin();
  const [paso, setPaso] = useState<Paso | null>(null);
  const [nombre, setNombre] = useState('');
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [repetida, setRepetida] = useState('');
  const [codigo, setCodigo] = useState('');
  const [pendiente, setPendiente] = useState<{ persona: Persona; temporal: string } | null>(null);
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    hayAdministrador().then((hay) => setPaso(hay ? 'entrar' : 'crear')).catch(() => setError('No se pudo leer el acceso guardado.'));
  }, []);
  if (!paso) return error ? <Text style={[e.texto, { padding: 24 }]}>{error}</Text> : null;

  const ir = (p: Paso) => { setPaso(p); setClave(''); setRepetida(''); setError(''); };
  const mostrarCodigo = (persona: Persona, nuevo: string) => { setPendiente({ persona, temporal: '' }); ir('codigo'); setCodigo(nuevo); };
  const avisar = (espera: number, texto: string) => setError(espera ? `Demasiados intentos. Espera ${espera} segundos.` : texto);

  const pasos: Record<Paso, () => Promise<void>> = {
    crear: async () => { const r = await crearAdministrador(nombre, usuario, clave); mostrarCodigo(r.persona, r.codigo); },
    entrar: async () => {
      const r = await entrar(usuario, clave);
      if (!r.ok) return avisar(r.espera, 'Usuario o contraseña incorrectos.');
      if (!r.temporal) return abrirSesion(r.persona);
      setPendiente({ persona: r.persona, temporal: clave });
      ir('cambiar');
    },
    recuperar: async () => {
      const r = await recuperarAdministrador(codigo, clave);
      if (r.intento.ok) mostrarCodigo(r.intento.persona, r.codigo!);
      else avisar(r.intento.espera, 'El código no es correcto.');
    },
    cambiar: async () => { await cambiarTemporal(pendiente!.persona.id, pendiente!.temporal, clave); abrirSesion(pendiente!.persona); },
    codigo: async () => abrirSesion(pendiente!.persona),
  };

  const continuar = async () => {
    if (ocupado) return;
    setError('');
    if (paso !== 'entrar' && paso !== 'codigo' && clave !== repetida) return setError('Las contraseñas no son iguales.');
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
      {paso === 'crear' ? <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} autoComplete="name" maxLength={40} /> : null}
      {paso === 'crear' || paso === 'entrar' ? <Campo etiqueta="Usuario" value={usuario} onChangeText={setUsuario} autoCapitalize="none" autoCorrect={false} autoComplete="username" maxLength={20} /> : null}
      {paso === 'recuperar' ? <Campo etiqueta="Código de recuperación" value={codigo} onChangeText={setCodigo} autoCapitalize="characters" autoCorrect={false} maxLength={14} /> : null}
      {paso === 'codigo' ? <Text style={e.codigo} selectable>{codigo}</Text> : (
        <>
          <Campo etiqueta={paso === 'entrar' || paso === 'crear' ? 'Contraseña' : 'Contraseña nueva'} value={clave} onChangeText={setClave} secureTextEntry autoCapitalize="none" autoComplete={nueva ? 'new-password' : 'current-password'} onSubmitEditing={nueva ? undefined : continuar} />
          {nueva ? <Campo etiqueta="Repite la contraseña" value={repetida} onChangeText={setRepetida} secureTextEntry autoCapitalize="none" autoComplete="new-password" onSubmitEditing={continuar} /> : null}
        </>
      )}
      {error ? <Text style={e.error} accessibilityLiveRegion="assertive">{error}</Text> : null}
      <Boton texto={t.boton} onPress={continuar} />
      {paso === 'entrar' || paso === 'recuperar' ? (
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
  codigo: { fontSize: 28, fontWeight: '800', letterSpacing: 2, textAlign: 'center', color: color.bosque, backgroundColor: color.aviso, borderRadius: 14, paddingVertical: 24, overflow: 'hidden' },
  error: { fontSize: 15, fontWeight: '600', color: '#B3361F' },
  enlace: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  enlaceTexto: { fontSize: 16, fontWeight: '700', color: color.bosque },
});
