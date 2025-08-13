document.addEventListener('DOMContentLoaded', function() {
  // Referencias a los campos
  const form = document.getElementById('form-control');
  const fechaInput = document.getElementById('fecha');
  const horaInput = document.getElementById('hora');
  const exportarBtn = document.getElementById('exportar');
  const tablaBody = document.querySelector('#tabla-controles tbody');

  // Fecha automática (hoy)
  const hoy = new Date().toISOString().slice(0, 10);
  fechaInput.value = hoy;
  fechaInput.readOnly = true;

  // Hora automática al cargar
  function setHoraActual() {
    const ahora = new Date();
    const horaStr = ahora.toTimeString().slice(0,5);
    horaInput.value = horaStr;
    actualizarFranjaHoraria();
  }
  setHoraActual();

  // Franja horaria
  function obtenerFranjaHoraria(horaStr) {
    const [hora, minutos] = horaStr.split(':').map(Number);
    if (hora < 10) return 'Mañana';
    if (hora < 15) return 'Mediodía';
    if (hora <= 18) return 'Tarde';
    return 'Fuera de horario';
  }

  // Habilitar/deshabilitar checkboxes según franja
  function actualizarFranjaHoraria() {
    const franja = obtenerFranjaHoraria(horaInput.value);
    document.querySelectorAll('.recibido-check').forEach(chk => {
      chk.disabled = franja !== 'Mañana';
      if (franja !== 'Mañana') {
        chk.checked = false;
        chk.nextElementSibling.style.textDecoration = 'none';
      }
    });
    document.querySelectorAll('.entregado-check').forEach(chk => {
      chk.disabled = franja !== 'Tarde';
      if (franja !== 'Tarde') {
        chk.checked = false;
        chk.nextElementSibling.style.textDecoration = 'none';
      }
    });
    actualizarTachado('recibido-check');
    actualizarTachado('entregado-check');
  }

  // Lógica visual para tachar
  function actualizarTachado(clase) {
    document.querySelectorAll('.' + clase).forEach(chk => {
      const label = chk.nextElementSibling;
      if (chk.checked) {
        label.style.textDecoration = 'line-through';
      } else {
        label.style.textDecoration = 'none';
      }
    });
  }
  document.querySelectorAll('.recibido-check').forEach(chk => {
    chk.addEventListener('change', () => actualizarTachado('recibido-check'));
  });
  document.querySelectorAll('.entregado-check').forEach(chk => {
    chk.addEventListener('change', () => actualizarTachado('entregado-check'));
  });

  // Limitar horario de uso y actualizar franja
  horaInput.addEventListener('change', function() {
    const [hora, minutos] = horaInput.value.split(':').map(Number);
    if (hora < 6 || hora > 18) {
      alert('Solo puedes registrar controles entre 06:00 y 18:00');
      setHoraActual();
    }
    actualizarFranjaHoraria();
  });

  // Registro de controles
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    const franja = obtenerFranjaHoraria(horaInput.value);
    let recibido = '';
    let entregado = '';
    if (franja === 'Mañana') {
      recibido = Array.from(document.querySelectorAll('.recibido-check')).filter(chk => chk.checked).map(chk => chk.value).join(', ');
    }
    if (franja === 'Tarde') {
      entregado = Array.from(document.querySelectorAll('.entregado-check')).filter(chk => chk.checked).map(chk => chk.value).join(', ');
    }
    const nuevoControl = {
      fecha: fechaInput.value,
      hora: horaInput.value,
      franja,
      numero_maquina: form.numero_maquina.value,
      articulo: form.articulo.value,
      tejedor: form.tejedor.value,
      recibido,
      entregado,
      observaciones: form.observaciones.value,
      firma: form.firma.value
    };
    const controles = JSON.parse(localStorage.getItem('controlesCalidad') || '[]');
    controles.push(nuevoControl);
    localStorage.setItem('controlesCalidad', JSON.stringify(controles));
    form.reset();
    fechaInput.value = hoy;
    setHoraActual();
    cargarControles();
  });

  // Mostrar controles en la tabla
  function cargarControles() {
    const controles = JSON.parse(localStorage.getItem('controlesCalidad') || '[]');
    tablaBody.innerHTML = '';
    controles.forEach(ctrl => {
      const fila = document.createElement('tr');
      fila.innerHTML = `
        <td>${ctrl.fecha}</td>
        <td>${ctrl.hora}</td>
        <td>${ctrl.numero_maquina}</td>
        <td>${ctrl.articulo}</td>
        <td>${ctrl.tejedor}</td>
        <td>${ctrl.recibido}</td>
        <td>${ctrl.entregado}</td>
        <td>${ctrl.observaciones}</td>
        <td>${ctrl.firma}</td>
      `;
      tablaBody.appendChild(fila);
    });
  }
  cargarControles();

  // Exportar a Excel
  exportarBtn.addEventListener('click', function() {
    const controles = JSON.parse(localStorage.getItem('controlesCalidad') || '[]');
    const ws = XLSX.utils.json_to_sheet(controles);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Controles');
    XLSX.writeFile(wb, 'controles_calidad.xlsx');
  });
});
