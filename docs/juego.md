# Traspaso · diseño de la fase 2

## Primera partida

La meta es abastecer una tienda propia con pan elaborado a partir de trigo propio. El carrito sigue disponible para vender en otro barrio. La partida es abierta. El panel propone el siguiente objetivo y Caja reúne las propiedades y los diez movimientos más recientes. Todo el dinero es ficticio.

Cada hora simulada dura diez segundos reales y cada jornada cuatro minutos. Un ciclo empieza a las 08:00. Por hora se reponen los NPC, se cruzan órdenes, se produce, se vende, se liquidan los créditos y al final de la jornada se aplican tasas. Las ventas dependen del tráfico, la población, la renta, la hora, la calidad de la tienda y el precio. Los puestos del mismo barrio comparten demanda. Los peatones en pantalla son una representación, no un recuento individual de compradores.

| Operación | Condiciones |
|---|---|
| Carrito | Traslado gratuito a un solar libre. Vende hasta 2 panes/h. |
| Huerto | 24 €. Hasta 4 trigos/h por nivel en Vega Sur y 2 fuera. Coste de 0,19 € por trigo. |
| Obrador | 36 €. Un trigo y 0,29 € por pan. Hasta 4 por nivel en El Astillero y 2 fuera. |
| Tienda | 42 €. Hasta 4 panes/h por nivel. Cada nivel aporta 20 % de calidad adicional. |
| Ampliación | 22 € y 44 € para los niveles 2 y 3. El almacén parte de 48 plazas y gana 20 por nivel construido. Si expira un contrato, el excedente impide nuevas entradas hasta consumirlo. |
| Alquiler | 9 € por 72 horas. Las obras se pierden al vencer si el suelo sigue alquilado. Subarriendo de solar vacío a un NPC por hasta 12 € prorrateados. |
| Compra | Precio según la renta del barrio y semilla. Un solar propio vacío se puede arrendar por 72 h. |
| Crédito | 40 € sobre una propiedad, un crédito a la vez. Liquidación de 44 € a las 120 h o devolución anticipada por la misma cantidad. En mora se reintenta cada hora. Embargo desactivado. |

El mercado cruza primero el mejor precio neto de transporte al almacén de Lima. El porte por unidad es 2 céntimos más la distancia redondeada entre centros. Los NPC ajustan ofertas y demanda según existencias y caja. Solo huertos y obradores producen bienes después de las existencias iniciales. Las órdenes inmediatas se completan íntegramente o se rechazan. Hay una orden limitada persistente de diez unidades con ejecuciones parciales y cancelación. Los límites son predefinidos. El transporte entre instalaciones propias se considera incluido en producción.

Los gastos automatizados de producción se detienen por debajo de 10 €. Con saldo bajo se puede hacer un reparto de emergencia por 5 € cada seis horas. Tras 30 segundos sin consultas, al volver se procesan hasta 720 horas simuladas de ausencia. El exceso de tiempo se descarta para acotar la espera. Se venden existencias y los NPC siguen operando. Gastos, órdenes limitadas, contratos y deuda del jugador quedan en pausa. Una ausencia corta sigue la simulación normal.

## Ensayo de equilibrio

Con seis NPC, una estrategia que recompra diez panes al quedar menos de cuatro y 60 días por semilla, el primer ensayo concentró el efectivo en el jugador. Se aplicó una tasa diaria del 3,5 % solo al exceso sobre 600 €. Los NPC distribuyen dividendos por el exceso sobre 360 €. El Gini de caja final pasó de 0,49–0,52 a 0,34–0,36. También se ajustó el horario de demanda al reloj visible.

| Semilla | Precio medio inicial → final | Variación | Horas hasta duplicar caja | Crecimiento diario |
|---|---|---|---|---|
| 42 | 3,312 → 3,312 € | +0,010 % | 37 | 31,63 € |
| 73 | 3,311 → 3,314 € | +0,083 % | 33 | 34,72 € |
| 125 | 3,318 → 3,315 € | −0,090 % | 32 | 34,42 € |

En estos ensayos hubo cero días sin ventas y cero empresas sin existencias con menos de 0,19 € al cierre. La variación compara el precio minorista ponderado del primer y último día. El Gini excluye inmuebles e inventarios. Estas pruebas no miden diversión ni garantizan estabilidad con jugadores reales. Revisar concentración, subarriendos, competencia y crédito con estrategias más variadas antes de abrir el servidor.
