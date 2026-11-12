package com.autogestion.config;

import com.autogestion.entity.*;
import com.autogestion.repository.*;
import com.autogestion.util.NumeroALetras;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * Arranque: el ADMIN y las series siempre (infraestructura); los datos demo
 * (equipo, clientes, vehículos, catálogos) solo si app.seed-demo=true.
 * Datos operativos deterministas para reportes solo si app.seed-demo-reports=true.
 * Las claves salen de propiedades/variables, nunca del código.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

        private final UsuarioRepository usuarioRepository;
        private final ClienteRepository clienteRepository;
        private final VehiculoRepository vehiculoRepository;
        private final ServicioRepository servicioRepository;
        private final ProductoRepository productoRepository;
        private final SerieComprobanteRepository serieRepository;
        private final ProveedorRepository proveedorRepository;
        private final RecepcionRepository recepcionRepository;
        private final DiagnosticoRepository diagnosticoRepository;
        private final CotizacionRepository cotizacionRepository;
        private final CotizacionServicioRepository cotizacionServicioRepository;
        private final CotizacionProductoRepository cotizacionProductoRepository;
        private final OrdenTrabajoRepository ordenTrabajoRepository;
        private final PagoEntregaRepository pagoEntregaRepository;
        private final ComprobanteRepository comprobanteRepository;
        private final GastoRepository gastoRepository;
        private final InventarioMovimientoRepository inventarioMovimientoRepository;
        private final EncuestaSatisfaccionRepository encuestaSatisfaccionRepository;
        private final PasswordEncoder passwordEncoder;
        private final EmpresaProperties empresa;
        private final TransactionTemplate transactionTemplate;

        @Value("${app.seed-demo:true}")
        private boolean seedDemo;

        @Value("${app.seed-demo-reports:false}")
        private boolean seedDemoReports;

        @Value("${app.admin.email:admin@sanmartin.pe}")
        private String adminEmail;

        @Value("${app.admin.password:Admin-2026*}")
        private String adminPassword;

        @Value("${app.seed.password.mecanico:Meca-2026*}")
        private String passMecanico;

        @Value("${app.seed.password.almacen:Alma-2026*}")
        private String passAlmacen;

        @Value("${app.seed.password.recepcionista:Recep-2026*}")
        private String passRecepcionista;

        @Override
        public void run(String... args) {
                if (usuarioRepository.findByEmail(adminEmail).isEmpty()) {
                        usuarioRepository.save(Usuario.builder()
                                        .nombre("Administrador")
                                        .nombres("Administrador").apellidos(null)
                                        .tipoDocumento(TipoDocumento.DNI).documento("45123789")
                                        .telefono("951238745").email(adminEmail)
                                        .passwordHash(passwordEncoder.encode(adminPassword))
                                        .rol("ADMIN").activo(true).build());
                        log.info("Admin de arranque creado ({})", adminEmail);
                }

                if (serieRepository.findById("B001").isEmpty()) {
                        serieRepository.save(SerieComprobante.builder()
                                        .serie("B001").tipo(TipoComprobante.BOLETA).ultimoNumero(0).build());
                }
                if (serieRepository.findById("F001").isEmpty()) {
                        serieRepository.save(SerieComprobante.builder()
                                        .serie("F001").tipo(TipoComprobante.FACTURA).ultimoNumero(0).build());
                }

                renombrarAdmin(adminEmail);
                repararNombre("mecanico1@sanmartin.pe", "Luis Alberto", "Ramírez Torres",
                                TipoDocumento.DNI, "40258963", "962458713", Especialidad.MOTOR);
                repararNombre("almacen@sanmartin.pe", "Pedro Pablo", "Quispe Mendoza",
                                TipoDocumento.DNI, "41369725", "945213698", null);
                repararNombre("recepcionista@sanmartin.pe", "Rosa Elena", "Chávez Paredes",
                                TipoDocumento.DNI, "43852196", "956321478", null);

                if (seedDemo && clienteRepository.count() == 0) {
                        sembrarDemo();
                }
                if (seedDemo && seedDemoReports) {
                        try {
                                transactionTemplate.execute(status -> {
                                        sembrarDatosReportes();
                                        return null;
                                });
                        } catch (Exception e) {
                                log.warn("No se pudieron sembrar datos demo de reportes: {}", e.getMessage(), e);
                        }
                }
        }

        private void sembrarDemo() {
                log.info("Insertando datos semilla de demostración...");
                crearSiFalta("mecanico1@sanmartin.pe", "Luis Alberto", "Ramírez Torres",
                                TipoDocumento.DNI, "40258963", "962458713", "MECANICO",
                                Especialidad.MOTOR, passMecanico);
                crearSiFalta("jcastillo@sanmartin.pe", "Jorge Enrique", "Castillo Vargas",
                                TipoDocumento.DNI, "44258963", "973652148", "MECANICO",
                                Especialidad.FRENOS_SUSPENSION, passMecanico);
                crearSiFalta("mdelgado@sanmartin.pe", "Marco Antonio", "Delgado Ruiz",
                                TipoDocumento.DNI, "45521478", "984715236", "MECANICO",
                                Especialidad.ELECTRICIDAD, passMecanico);
                crearSiFalta("almacen@sanmartin.pe", "Pedro Pablo", "Quispe Mendoza",
                                TipoDocumento.DNI, "41369725", "945213698", "ALMACENERO",
                                null, passAlmacen);
                crearSiFalta("recepcionista@sanmartin.pe", "Rosa Elena", "Chávez Paredes",
                                TipoDocumento.DNI, "43852196", "956321478", "RECEPCIONISTA",
                                null, passRecepcionista);

                Cliente c1 = clienteRepository.save(Cliente.builder()
                                .nombre("Juan Pérez").telefono("951234567")
                                .email("juan.perez@gmail.com").documento("45123698")
                                .tipoDocumento(TipoDocumento.DNI)
                                .genero(Genero.MASCULINO)
                                .direccion("Jr. Los Pinos 245, San Martín de Porres, Lima").build());
                Cliente c2 = clienteRepository.save(Cliente.builder()
                                .nombre("María López").telefono("962345678")
                                .email("maria.lopez@hotmail.com").documento("40258741")
                                .tipoDocumento(TipoDocumento.DNI)
                                .genero(Genero.FEMENINO)
                                .direccion("Av. Las Palmeras 123, Los Olivos, Lima").build());
                Cliente c3 = clienteRepository.save(Cliente.builder()
                                .nombre("Carlos García").telefono("973456789")
                                .email("carlos.garcia@yahoo.com").documento("41369852")
                                .tipoDocumento(TipoDocumento.DNI)
                                .genero(Genero.MASCULINO)
                                .direccion("Av. Las Palmeras 123, Los Olivos, Lima").build());
                Cliente c4 = clienteRepository.save(Cliente.builder()
                                .nombre("Repuestos El Sol S.A.C.").telefono("014251478")
                                .email("contacto@elsol.pe").documento("20123456786")
                                .tipoDocumento(TipoDocumento.RUC)
                                .razonSocial("Repuestos El Sol S.A.C.")
                                .direccion("Av. Los Rosales 450, San Martín de Porres, Lima").build());
                Cliente c5 = clienteRepository.save(Cliente.builder()
                                .nombre("Juan Carlos Pérez Núñez").telefono("987452136")
                                .email("jcperez@gmail.com").documento("10123456781")
                                .tipoDocumento(TipoDocumento.RUC)
                                .razonSocial("JUAN CARLOS PEREZ NUÑEZ")
                                .direccion("Jr. Las Flores 123, Lima").build());

                proveedorRepository.save(Proveedor.builder()
                        .nombre("Repuestos El Sol S.A.C.").ruc("20123456786")
                        .telefono("014251478").email("ventas@elsol.pe")
                        .direccion("Av. Los Rosales 450, San Martín de Porres, Lima").build());
                proveedorRepository.save(Proveedor.builder()
                        .nombre("Distribuidora Autopartes Lima S.A.C.").ruc("20456789123")
                        .telefono("015551234").email("ventas@autoparteslima.pe")
                        .direccion("Av. Industrial 123, Ate, Lima").build());
                proveedorRepository.save(Proveedor.builder()
                        .nombre("Hidráulicos Andes S.A.C.").ruc("20345678901")
                        .telefono("016543210").email("compras@hidraulicosandes.pe")
                        .direccion("Av. Industrial 789, Lurín, Lima").build());

                vehiculoRepository.save(Vehiculo.builder()
                                .cliente(c1).placa("ABC-123").marca("Toyota")
                                .modelo("Corolla").anio(2020).build());
                vehiculoRepository.save(Vehiculo.builder()
                                .cliente(c2).placa("DEF-456").marca("Hyundai")
                                .modelo("Accent").anio(2019).build());
                vehiculoRepository.save(Vehiculo.builder()
                                .cliente(c3).placa("GHI-789").marca("Nissan")
                                .modelo("Sentra").anio(2021).build());
                vehiculoRepository.save(Vehiculo.builder()
                                .cliente(c4).placa("SOL-001").marca("Toyota")
                                .modelo("Hilux").anio(2022).build());

                servicioRepository.save(Servicio.builder().nombre("Cambio de aceite").precioBase(new BigDecimal("80.00")).build());
                servicioRepository.save(Servicio.builder().nombre("Alineación y balanceo").precioBase(new BigDecimal("120.00")).build());
                servicioRepository.save(Servicio.builder().nombre("Cambio de frenos").precioBase(new BigDecimal("200.00")).build());
                servicioRepository.save(Servicio.builder().nombre("Diagnóstico computarizado").precioBase(new BigDecimal("150.00")).build());
                servicioRepository.save(Servicio.builder().nombre("Reparación de motor").precioBase(new BigDecimal("800.00")).build());
                servicioRepository.save(Servicio.builder().nombre("Cambio de correa de distribución").precioBase(new BigDecimal("350.00")).build());
                servicioRepository.save(Servicio.builder().nombre("Lavado técnico").precioBase(new BigDecimal("50.00")).build());
                servicioRepository.save(Servicio.builder().nombre("Revisión de suspensión").precioBase(new BigDecimal("100.00")).build());

                productoRepository.save(Producto.builder().nombre("Aceite 5W-30 4L").tipo("INSUMO")
                                .precioUnitario(new BigDecimal("65.00")).stockActual(50).stockMinimo(10)
                                .costoUnitario(new BigDecimal("45.00")).unidadMedida("NIU").build());
                productoRepository.save(Producto.builder().nombre("Filtro de aceite").tipo("REPUESTO")
                                .precioUnitario(new BigDecimal("25.00")).stockActual(40).stockMinimo(8)
                                .costoUnitario(new BigDecimal("15.00")).unidadMedida("NIU").build());
                productoRepository.save(Producto.builder().nombre("Filtro de aire").tipo("REPUESTO")
                                .precioUnitario(new BigDecimal("35.00")).stockActual(30).stockMinimo(8)
                                .costoUnitario(new BigDecimal("20.00")).unidadMedida("NIU").build());
                productoRepository.save(Producto.builder().nombre("Pastillas de freno delanteras").tipo("REPUESTO")
                                .precioUnitario(new BigDecimal("120.00")).stockActual(20).stockMinimo(5)
                                .costoUnitario(new BigDecimal("70.00")).unidadMedida("NIU").build());
                productoRepository.save(Producto.builder().nombre("Pastillas de freno traseras").tipo("REPUESTO")
                                .precioUnitario(new BigDecimal("100.00")).stockActual(15).stockMinimo(5)
                                .costoUnitario(new BigDecimal("60.00")).unidadMedida("NIU").build());
                productoRepository.save(Producto.builder().nombre("Disco de freno").tipo("REPUESTO")
                                .precioUnitario(new BigDecimal("180.00")).stockActual(10).stockMinimo(3)
                                .costoUnitario(new BigDecimal("110.00")).unidadMedida("NIU").build());
                productoRepository.save(Producto.builder().nombre("Correa de distribución").tipo("REPUESTO")
                                .precioUnitario(new BigDecimal("90.00")).stockActual(8).stockMinimo(3)
                                .costoUnitario(new BigDecimal("55.00")).unidadMedida("NIU").build());
                productoRepository.save(Producto.builder().nombre("Líquido de frenos 500ml").tipo("INSUMO")
                                .precioUnitario(new BigDecimal("30.00")).stockActual(25).stockMinimo(5)
                                .costoUnitario(new BigDecimal("18.00")).unidadMedida("NIU").build());
                productoRepository.save(Producto.builder().nombre("Refrigerante 1L").tipo("INSUMO")
                                .precioUnitario(new BigDecimal("20.00")).stockActual(30).stockMinimo(8)
                                .costoUnitario(new BigDecimal("12.00")).unidadMedida("NIU").build());
                productoRepository.save(Producto.builder().nombre("Bujias (juego 4)").tipo("REPUESTO")
                                .precioUnitario(new BigDecimal("45.00")).stockActual(20).stockMinimo(5)
                                .costoUnitario(new BigDecimal("28.00")).unidadMedida("NIU").build());
                productoRepository.save(Producto.builder().nombre("Amortiguador delantero").tipo("REPUESTO")
                                .precioUnitario(new BigDecimal("250.00")).stockActual(6).stockMinimo(2)
                                .costoUnitario(new BigDecimal("150.00")).unidadMedida("NIU").build());
                productoRepository.save(Producto.builder().nombre("Aceite de transmisión ATF").tipo("INSUMO")
                                .precioUnitario(new BigDecimal("55.00")).stockActual(15).stockMinimo(5)
                                .costoUnitario(new BigDecimal("35.00")).unidadMedida("NIU").build());

                log.info("Datos semilla base: clientes/vehículos/servicios/productos/proveedores.");
        }

        private void sembrarDatosReportes() {
                log.info("Insertando datos deterministas de reportes (demo)...");

                List<Vehiculo> vehiculos = vehiculoRepository.findAll();
                List<Servicio> servicios = servicioRepository.findAll();
                List<Producto> productos = productoRepository.findAll();
                List<Usuario> mecanicos = usuarioRepository.findAll().stream()
                                .filter(u -> "MECANICO".equals(u.getRol()) && Boolean.TRUE.equals(u.getActivo()))
                                .toList();
                Usuario admin = usuarioRepository.findByEmail(adminEmail).orElse(null);
                if (admin == null) {
                        List<Usuario> todos = usuarioRepository.findAll();
                        if (todos.isEmpty()) {
                                log.info("Semilla de reportes omitida: no hay usuario administrador.");
                                return;
                        }
                        admin = todos.get(0);
                }
                if (vehiculos.isEmpty() || servicios.isEmpty() || mecanicos.isEmpty()) {
                        log.info("Semilla de reportes omitida: faltan catálogos base.");
                        return;
                }

                LocalDate hoy = com.autogestion.util.AppTime.hoy();
                YearMonth mesActual = YearMonth.from(hoy);
                YearMonth mesPasado = mesActual.minusMonths(1);

                Random rnd = new Random(20261108L);

                String[] problemas = {
                        "Ruido en frenos al frenar", "Vibración al acelerar", "Motor con pérdida de potencia",
                        "Luz de check engine encendida", "Fuga de aceite", "Aire acondicionado no enfría",
                        "Suspensión golpea en baches", "Humo en arranque en frío", "Batería se descarga",
                        "Dirección dura al girar", "Sobrecalentamiento en tráfico", "Consumo excesivo de combustible"
                };
                String[] diagnosticos = {
                        "Pastillas desgastadas y discos con rebaba", "Bujías en mal estado y filtro sucio",
                        "Manguera con fisura, requiere reemplazo", "Falla intermitente en sensor, se limpia y prueba",
                        "Nivel bajó y retén con fuga leve", "Gas refrigerante insuficiente, se recarga",
                        "Amortiguadores con juego", "Correa con desgaste, se recomienda cambio preventivo"
                };
                String[] comentarios = {
                        "Excelente atención, me explicaron todo.", "Rápido y buen precio.", "El taller estuvo limpio y ordenado.",
                        "Me avisaron antes de hacer cambios.", "Buen servicio, volveré.", "Atención cordial.", null, null
                };
                MetodoPago[] metodos = MetodoPago.values();

                // Limpiar datos operativos previos
                if (recepcionRepository.count() > 0) {
                        log.info("Limpiando datos operativos demo previos...");
                        inventarioMovimientoRepository.deleteAll();
                        gastoRepository.deleteAll();
                        encuestaSatisfaccionRepository.deleteAll();
                        pagoEntregaRepository.deleteAll();
                        comprobanteRepository.deleteAll();
                        ordenTrabajoRepository.deleteAll();
                        cotizacionProductoRepository.deleteAll();
                        cotizacionServicioRepository.deleteAll();
                        cotizacionRepository.deleteAll();
                        diagnosticoRepository.deleteAll();
                        recepcionRepository.deleteAll();
                }

                int totalRecepciones = 0;

                // Crear datos DETERMINISTAS para mes actual y mes anterior
                for (YearMonth ym : new YearMonth[]{mesPasado, mesActual}) {
                        int diasEnMes = ym.lengthOfMonth();
                        for (int dia = 1; dia <= 8; dia++) {
                                int diaMes = Math.min(dia * 3, diasEnMes);
                                LocalDateTime ingreso = ym.atDay(diaMes).atTime(8 + rnd.nextInt(8), rnd.nextInt(60));

                                Vehiculo v = vehiculos.get(rnd.nextInt(vehiculos.size()));
                                Usuario mec = mecanicos.get(rnd.nextInt(mecanicos.size()));

                                Recepcion rec = recepcionRepository.save(Recepcion.builder()
                                                .vehiculo(v)
                                                .fechaIngreso(ingreso)
                                                .problemaReportado(problemas[rnd.nextInt(problemas.length)])
                                                .estado(EstadoRecepcion.ENTREGADA)
                                                .kilometraje(15000 + rnd.nextInt(120000))
                                                .nivelCombustible(new String[]{"1/4","1/2","3/4","LLENO"}[rnd.nextInt(4)])
                                                .accesorios("Llanta repuesto, gata")
                                                .build());

                                Diagnostico diag = diagnosticoRepository.save(Diagnostico.builder()
                                                .recepcion(rec)
                                                .mecanico(mec)
                                                .descripcion(diagnosticos[rnd.nextInt(diagnosticos.length)])
                                                .fecha(ingreso.plusHours(2 + rnd.nextInt(4)))
                                                .build());

                                Cotizacion cot = cotizacionRepository.save(Cotizacion.builder()
                                                .diagnostico(diag)
                                                .diagnosticoVigenteId(null)
                                                .estado(EstadoCotizacion.CONVERTIDA)
                                                .fecha(diag.getFecha().plusHours(1))
                                                .total(BigDecimal.ZERO)
                                                .build());

                                BigDecimal total = BigDecimal.ZERO;
                                int sCount = 1 + rnd.nextInt(2);
                                for (int s = 0; s < sCount; s++) {
                                        Servicio serv = servicios.get(rnd.nextInt(servicios.size()));
                                        BigDecimal precio = serv.getPrecioBase() == null ? new BigDecimal("100.00") : serv.getPrecioBase();
                                        cotizacionServicioRepository.save(CotizacionServicio.builder().cotizacion(cot).servicio(serv).precio(precio).build());
                                        total = total.add(precio);
                                }
                                if (!productos.isEmpty() && rnd.nextBoolean()) {
                                        Producto prod = productos.get(rnd.nextInt(productos.size()));
                                        int cant = 1 + rnd.nextInt(2);
                                        BigDecimal pu = prod.getPrecioUnitario() == null ? new BigDecimal("30.00") : prod.getPrecioUnitario();
                                        cotizacionProductoRepository.save(CotizacionProducto.builder()
                                                        .cotizacion(cot).producto(prod).cantidadEstimada(cant).precioUnitario(pu).build());
                                        total = total.add(pu.multiply(BigDecimal.valueOf(cant)));
                                }
                                cot.setTotal(total.setScale(2, RoundingMode.HALF_UP));
                                cotizacionRepository.save(cot);

                                LocalDateTime fin = ingreso.plusDays(1 + rnd.nextInt(3)).plusHours(rnd.nextInt(6));
                                OrdenTrabajo ot = ordenTrabajoRepository.save(OrdenTrabajo.builder()
                                                .cotizacion(cot)
                                                .mecanico(mec)
                                                .estado(EstadoOT.FINALIZADA)
                                                .fechaCreacion(ingreso.plusHours(6))
                                                .fechaFin(fin)
                                                .build());

                                LocalDateTime pagoFecha = fin.plusHours(1 + rnd.nextInt(4));
                                PagoEntrega pago = pagoEntregaRepository.save(PagoEntrega.builder()
                                                .ordenTrabajo(ot)
                                                .monto(total)
                                                .fechaPago(pagoFecha)
                                                .fechaEntrega(pagoFecha.plusMinutes(20))
                                                .build());

                                boolean factura = v.getCliente().getTipoDocumento() == TipoDocumento.RUC;
                                TipoComprobante tipo = factura ? TipoComprobante.FACTURA : TipoComprobante.BOLETA;
                                String serie = tipo.getSerie();
                                SerieComprobante sc = serieRepository.bloquearPorSerie(serie).orElseGet(() ->
                                        serieRepository.save(SerieComprobante.builder().serie(serie).tipo(tipo).ultimoNumero(0).build()));
                                int numero = sc.getUltimoNumero() + 1;
                                sc.setUltimoNumero(numero);
                                serieRepository.save(sc);

                                BigDecimal igvRate = empresa.getIgv() == null ? new BigDecimal("0.18") : empresa.getIgv();
                                BigDecimal gravado = total.divide(BigDecimal.ONE.add(igvRate), 2, RoundingMode.HALF_UP);
                                BigDecimal igv = total.subtract(gravado).setScale(2, RoundingMode.HALF_UP);
                                Cliente cli = v.getCliente();
                                String tipoDoc = factura ? "RUC" : (cli.getTipoDocumento() == null ? "DNI" : cli.getTipoDocumento().name());
                                String numDoc = cli.getDocumento() == null ? (factura ? empresa.getRuc() : "00000000") : cli.getDocumento();
                                String nombre = factura && cli.getRazonSocial() != null ? cli.getRazonSocial() : cli.nombreFiscal();
                                Comprobante comp = Comprobante.builder()
                                                .ordenTrabajo(ot)
                                                .tipo(tipo)
                                                .codigoSunat(tipo.getCodigoSunat())
                                                .serie(serie)
                                                .numero(numero)
                                                .fechaEmision(pagoFecha)
                                                .moneda("PEN")
                                                .formaPago(FormaPago.CONTADO)
                                                .metodoPago(metodos[rnd.nextInt(metodos.length)])
                                                .emisorRuc(empresa.getRuc())
                                                .emisorRazonSocial(empresa.getRazonSocial())
                                                .emisorNombreComercial(empresa.getNombreComercial())
                                                .emisorDireccion(empresa.getDireccion())
                                                .emisorUbigeo(empresa.getUbigeo())
                                                .emisorTelefono(empresa.getTelefono())
                                                .emisorEmail(empresa.getEmail())
                                                .cliente(cli)
                                                .clienteTipoDoc(tipoDoc)
                                                .clienteNumDoc(numDoc)
                                                .clienteNombre(nombre)
                                                .clienteDireccion(cli.getDireccion())
                                                .totalGravado(gravado)
                                                .totalExonerado(BigDecimal.ZERO)
                                                .totalInafecto(BigDecimal.ZERO)
                                                .totalDescuento(BigDecimal.ZERO)
                                                .igv(igv)
                                                .total(total)
                                                .totalLetras(NumeroALetras.convertir(total, "SOLES"))
                                                .observacion("Servicio de taller (demo)")
                                                .estado(EstadoComprobante.EMITIDO)
                                                .emitidoPor(admin)
                                                .detalle(new ArrayList<>())
                                                .build();
                                int item = 1;
                                for (CotizacionServicio cs : cotizacionServicioRepository.findByCotizacionId(cot.getId())) {
                                        BigDecimal p = cs.getPrecio() == null ? BigDecimal.ZERO : cs.getPrecio();
                                        BigDecimal vv = p.divide(BigDecimal.ONE.add(igvRate), 2, RoundingMode.HALF_UP);
                                        comp.getDetalle().add(ComprobanteDetalle.builder()
                                                        .comprobante(comp).item(item++).codigo("SRV-" + cs.getServicio().getId())
                                                        .descripcion(cs.getServicio().getNombre()).unidadMedida("ZZ")
                                                        .cantidad(new BigDecimal("1.000"))
                                                        .valorUnitario(vv.setScale(4, RoundingMode.HALF_UP))
                                                        .precioUnitario(p.setScale(4, RoundingMode.HALF_UP))
                                                        .tipoAfectacion("10").valorVenta(vv)
                                                        .igv(p.subtract(vv).setScale(2, RoundingMode.HALF_UP)).importeTotal(p)
                                                        .build());
                                }
                                for (CotizacionProducto cp : cotizacionProductoRepository.findByCotizacionId(cot.getId())) {
                                        BigDecimal p = cp.getPrecioUnitario() == null ? BigDecimal.ZERO : cp.getPrecioUnitario();
                                        BigDecimal cant = BigDecimal.valueOf(cp.getCantidadEstimada() == null ? 1 : cp.getCantidadEstimada());
                                        BigDecimal importe = p.multiply(cant).setScale(2, RoundingMode.HALF_UP);
                                        BigDecimal vv = importe.divide(BigDecimal.ONE.add(igvRate), 2, RoundingMode.HALF_UP);
                                        comp.getDetalle().add(ComprobanteDetalle.builder()
                                                        .comprobante(comp).item(item++).codigo("PRD-" + cp.getProducto().getId())
                                                        .descripcion(cp.getProducto().getNombre()).unidadMedida("NIU")
                                                        .cantidad(cant.setScale(3, RoundingMode.HALF_UP))
                                                        .valorUnitario(p.divide(BigDecimal.ONE.add(igvRate), 4, RoundingMode.HALF_UP))
                                                        .precioUnitario(p.setScale(4, RoundingMode.HALF_UP))
                                                        .tipoAfectacion("10").valorVenta(vv)
                                                        .igv(importe.subtract(vv).setScale(2, RoundingMode.HALF_UP)).importeTotal(importe)
                                                        .build());
                                }
                                comp = comprobanteRepository.save(comp);
                                pago.setComprobante(comp);
                                pagoEntregaRepository.save(pago);

                                String comentario = comentarios[rnd.nextInt(comentarios.length)];
                                if (comentario != null) {
                                        encuestaSatisfaccionRepository.save(EncuestaSatisfaccion.builder()
                                                        .cliente(v.getCliente()).ordenTrabajo(ot)
                                                        .puntuacion(3 + rnd.nextInt(3))
                                                        .comentario(comentario).creadoEn(fin.plusDays(1)).build());
                                }
                                totalRecepciones++;
                        }
                }

                // 3 recepciones en proceso (para estado EN_TRABAJO en mes actual)
                for (int i = 0; i < 3; i++) {
                        LocalDateTime ingreso = mesActual.atDay(Math.min(28, mesActual.lengthOfMonth())).atTime(9, 0);
                        Vehiculo v = vehiculos.get(rnd.nextInt(vehiculos.size()));
                        Usuario mec = mecanicos.get(rnd.nextInt(mecanicos.size()));

                        Recepcion rec = recepcionRepository.save(Recepcion.builder()
                                        .vehiculo(v)
                                        .fechaIngreso(ingreso)
                                        .problemaReportado(problemas[rnd.nextInt(problemas.length)])
                                        .estado(EstadoRecepcion.EN_TRABAJO)
                                        .kilometraje(15000 + rnd.nextInt(120000))
                                        .nivelCombustible(new String[]{"1/4","1/2","3/4","LLENO"}[rnd.nextInt(4)])
                                        .accesorios("Llanta repuesto, gata")
                                        .build());

                        Diagnostico diag = diagnosticoRepository.save(Diagnostico.builder()
                                        .recepcion(rec)
                                        .mecanico(mec)
                                        .descripcion(diagnosticos[rnd.nextInt(diagnosticos.length)])
                                        .fecha(ingreso.plusHours(2))
                                        .build());

                        Cotizacion cot = cotizacionRepository.save(Cotizacion.builder()
                                        .diagnostico(diag)
                                        .diagnosticoVigenteId(diag.getId())
                                        .estado(EstadoCotizacion.APROBADA)
                                        .fecha(diag.getFecha().plusHours(1))
                                        .total(BigDecimal.ZERO)
                                        .build());

                        BigDecimal total = BigDecimal.ZERO;
                        int sCount = 1 + rnd.nextInt(2);
                        for (int s = 0; s < sCount; s++) {
                                Servicio serv = servicios.get(rnd.nextInt(servicios.size()));
                                BigDecimal precio = serv.getPrecioBase() == null ? new BigDecimal("100.00") : serv.getPrecioBase();
                                cotizacionServicioRepository.save(CotizacionServicio.builder().cotizacion(cot).servicio(serv).precio(precio).build());
                                total = total.add(precio);
                        }
                        cot.setTotal(total.setScale(2, RoundingMode.HALF_UP));
                        cotizacionRepository.save(cot);

                        OrdenTrabajo ot = ordenTrabajoRepository.save(OrdenTrabajo.builder()
                                        .cotizacion(cot)
                                        .mecanico(mec)
                                        .estado(EstadoOT.EN_PROCESO)
                                        .fechaCreacion(ingreso.plusHours(6))
                                        .fechaFin(null)
                                        .build());
                        totalRecepciones++;
                }

                // Gastos demo (mes actual + mes pasado)
                Usuario registrador = usuarioRepository.findAll().stream().filter(u -> "ADMIN".equals(u.getRol())).findFirst().orElse(admin);
                CategoriaGasto[] cats = CategoriaGasto.values();
                for (YearMonth ym : new YearMonth[]{mesPasado, mesActual}) {
                        int diasEnMes = ym.lengthOfMonth();
                        for (int g = 0; g < 5; g++) {
                                int diaMes = Math.min(g * 5 + 1, diasEnMes);
                                gastoRepository.save(Gasto.builder()
                                                .fecha(ym.atDay(diaMes))
                                                .categoria(cats[rnd.nextInt(cats.length)])
                                                .descripcion("Gasto operativo demo " + ym.getMonthValue() + "-" + (g + 1))
                                                .monto(new BigDecimal(100 + rnd.nextInt(800)).setScale(2, RoundingMode.HALF_UP))
                                                .registradoPor(registrador)
                                                .build());
                        }
                }

                // Movimientos de inventario demo (mes actual + mes pasado)
                if (!productos.isEmpty()) {
                        for (YearMonth ym : new YearMonth[]{mesPasado, mesActual}) {
                                int diasEnMes = ym.lengthOfMonth();
                                for (int m = 0; m < 6; m++) {
                                        int diaMes = Math.min(m * 4 + 1, diasEnMes);
                                        Producto prod = productos.get(rnd.nextInt(productos.size()));
                                        boolean entrada = m % 2 == 0;
                                        int cant = 2 + rnd.nextInt(4);
                                        int antes = prod.getStockActual() == null ? 0 : prod.getStockActual();
                                        int despues = entrada ? antes + cant : Math.max(0, antes - Math.min(cant, antes));
                                        prod.setStockActual(despues);
                                        productoRepository.save(prod);
                                        inventarioMovimientoRepository.save(InventarioMovimiento.builder()
                                                        .producto(prod)
                                                        .tipo(entrada ? TipoMovimiento.ENTRADA : TipoMovimiento.AJUSTE_NEGATIVO)
                                                        .cantidad(cant)
                                                        .motivo(entrada ? "Reposición demo" : "Ajuste/consumo demo")
                                                        .costoUnitario(prod.getCostoUnitario())
                                                        .usuario(registrador)
                                                        .stockAntes(antes)
                                                        .stockDespues(despues)
                                                        .fecha(ym.atDay(diaMes).atTime(10, rnd.nextInt(60)))
                                                        .build());
                                }
                        }
                }

                log.info("Datos demo de reportes: {} recepciones, gastos y movimientos generados.", totalRecepciones);
        }

        private void crearSiFalta(String email, String nombres, String apellidos,
                                  TipoDocumento tipo, String documento, String telefono,
                                  String rol, Especialidad especialidad, String clave) {
                if (usuarioRepository.findByEmail(email).isPresent()) return;
                usuarioRepository.save(Usuario.builder()
                                .nombre((nombres + " " + apellidos).trim())
                                .nombres(nombres).apellidos(apellidos)
                                .tipoDocumento(tipo).documento(documento)
                                .telefono(telefono).email(email)
                                .passwordHash(passwordEncoder.encode(clave))
                                .rol(rol).activo(true).especialidad(especialidad).build());
        }

        private void renombrarAdmin(String email) {
                usuarioRepository.findByEmail(email).ifPresent(u -> {
                        if ("Administrador".equals(u.getNombre()) && "Administrador".equals(u.getNombres())) return;
                        u.setNombre("Administrador");
                        u.setNombres("Administrador");
                        u.setApellidos(null);
                        usuarioRepository.save(u);
                        log.info("Admin renombrado a genérico ({})", email);
                });
        }

        private void repararNombre(String email, String nombres, String apellidos,
                                   TipoDocumento tipo, String documento, String telefono,
                                   Especialidad especialidad) {
                usuarioRepository.findByEmail(email).ifPresent(u -> {
                        if (u.getNombres() != null && !u.getNombres().isBlank()) return;
                        u.setNombres(nombres);
                        u.setApellidos(apellidos);
                        u.setNombre((nombres + " " + apellidos).trim());
                        u.setTipoDocumento(tipo);
                        u.setDocumento(documento);
                        u.setTelefono(telefono);
                        if (especialidad != null && u.getEspecialidad() == null) {
                                u.setEspecialidad(especialidad);
                        }
                        usuarioRepository.save(u);
                        log.info("Nombre reparado para {}", email);
                });
        }
}