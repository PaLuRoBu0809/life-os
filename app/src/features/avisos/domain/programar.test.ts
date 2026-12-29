import vectores from '../../../../../contracts/vectores-avisos.json';
import { REGLAS_POR_DEFECTO, repartirRecordatorios } from './programar';

it.each(vectores.casos)('$nombre', ({ recordatorios, situacion, esperado }) => {
  const { suenan, aBandeja } = repartirRecordatorios(recordatorios, situacion);
  expect({
    suenan: suenan.map(({ id }) => id),
    aBandeja: aBandeja.map(({ recordatorio, motivo }) => ({ id: recordatorio.id, motivo })),
  }).toEqual(esperado);
});

it('de fábrica suenan 5 al día y hay silencio de 22:00 a 06:00', () => {
  expect(REGLAS_POR_DEFECTO).toEqual(vectores.porDefecto);
});
