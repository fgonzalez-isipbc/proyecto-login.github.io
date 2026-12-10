// Definir una variable de nuestra llave de Google Apps
const URL_APPS_SCRIPT = "https://script.google.com/macros/s/AKfycbzV2WwP_75NEaRAjU691IebtIM68ZJ8yHXkBBjJAhnkx-ZhCFqCSkyBOzn1FPXzI4CN/exec";


const vistaLogin = document.getElementById("vistaLogin");
const vistaApp = document.getElementById("vistaApp");

document.getElementById("btnLogin").addEventListener('click', iniciarSesion);

// Asignarle un evento al boton
document.getElementById("btnCargar").addEventListener('click', obtenerDatos);
const ventana = document.getElementById("ventana");
document.getElementById("btnAbrirPopUp").addEventListener('click', ()=> {
    ventana.style.display = "block";
})
document.getElementById("btnCancelar").addEventListener('click', ()=> {
    ventana.style.display = "none";
});

document.getElementById("btnGuardar").addEventListener('click', guardarDatos);

// Funcion Asincrona para login
async function iniciarSesion() {

    const usuario = document.getElementById("loginusuario").value;
    const password = document.getElementById("loginPassword").value;
    const mensaje = document.getElementById("mensajeLogin");

    if(usuario === "" || password === "") {
        mensaje.textContent = "Por favor ingresa los datos primero!!!!"
        return;
    }

    mensaje.textContent = "Verificando datos....";

    const datosLogin = {
        accion: "LOGIN",
        user: usuario,
        password: password
    };

    try {
        const respuesta = await fetch(URL_APPS_SCRIPT, {
            method: 'POST',
            redirect: 'follow',
            body: JSON.stringify(datosLogin)
        });

        const resultado = await respuesta.json();

        if(resultado.estado === 'Exito') {
            mensaje.textContent = "";

            vistaLogin.style.display = "none";
            vistaApp.style.display = "block";

            obtenerDatos();
        }else {
            mensaje.textContent = resultado.mensaje;
        }
    }catch(error) {
        console.error("Error de login: ", error);
        mensaje.textContent = "Error de conexion con el server"
    }

}


// Funciones Sincronas / Asincronas
async function obtenerDatos() {

    const contenedor = document.getElementById("contenedorTabla");
    contenedor.textContent = 'Cargando datos desde la base de datos...'

    try{

        // Logica de la peticion
        const respuesta = await fetch(URL_APPS_SCRIPT, {
            method: 'GET',
            redirect: 'follow'
        });

        const resultado = await respuesta.json();

        if(resultado.estado === 'Exito') {
            construirTabla(resultado.datos);
        }else{
            contenedor.textContent = 'Error' + resultado.datos;
        }

    }catch(error) {
        console.error('Error al solicitar los datos:', error);
        contenedor.textContent = 'Error de conexcion al obetner los datos...'
    }

}

function construirTabla(datos) {
    const contenedor = document.getElementById("contenedorTabla");
    
    if(datos.length === 0) {
        contenedor.textContent = 'La base de datos esta vacia...'
        return;
    }

    const columnas = Object.keys(datos[0]);

    let html = '<table><thead><tr>';
    columnas.forEach(col => {
        html += `<th>${col}</th>`;
    });

    html += '<th>Acciones</th>';
    html += '</tr></thead><tbody>';

    datos.forEach((fila, indice) => {

        const numeroFila = indice + 2;

        html += '<tr>';

        columnas.forEach(col => {
            html += `<td>${fila[col] !== undefined ? fila[col] : ''}</td>`
        });

        html += `<td><button onclick="eliminarRegistros(${numeroFila})"> Eliminar </button></td>`;
        html += '</tr>';

    });

    html += '</tbody></table>';
    contenedor.innerHTML = html;
    
}

async function guardarDatos() {

    const btn_guardar = document.getElementById("btnGuardar");
    btn_guardar.disable = true;
    btn_guardar.textContent = "Guardando...";
    
    const nombre = document.getElementById("campoNombre").value;
    const edad = document.getElementById("campoEdad").value;
    const correo = document.getElementById("campoCorreo").value;

    if(nombre === "" || edad === "" || correo === "") {
        alert("Favor de llenar todos los datos");
        return;
    }

    const nuevoRegistro = {
        accion: "guardar",
        Nombre: nombre,
        Edad: edad,
        Correo: correo
    };

    try {

        const respuesta = await fetch(URL_APPS_SCRIPT, {
            method: 'POST',
            body: JSON.stringify(nuevoRegistro)
        });

        const resultado = await respuesta.json();

        if(resultado.estado === 'Exito') {
            alert('Registro guardado con exito');
            ventana.style.display = 'none';

            document.getElementById("campoNombre").value = "";
            document.getElementById("campoEdad").value = "";
            document.getElementById("campoCorreo").value = "";

            obtenerDatos();
            btn_guardar.disable = false;
            btn_guardar.textContent = "Guardar";
        }

    }catch(error) {
        console.error('Error al guardar', error);
        alert('Error al guardar la informacion');
    }

}

async function eliminarRegistros(numeroFila) {
    
    const confirmar = confirm('Estas seguro de eliminar el registro seleccionado???');
    if(!confirmar) {
        return;
    }

    const datosEliminar = {
        accion: "DELETE",
        fila: numeroFila
    };

    try {

        const respuesta = await fetch(URL_APPS_SCRIPT, {
            method: 'POST',
            body: JSON.stringify(datosEliminar)
        });

        const resultado = await respuesta.json();

        if(resultado.estado === 'Exito'){
            alert('Registro eliminado correctamente!!!');
            obtenerDatos();
        }else {
            alert('Error de eliminacion: ', resultado.datos);
        }

    }catch(error) {
        console.error('Error al eliminar el registro:', error);
        alert('Error en la transaccion de eliminar registro!!!');
    }
}
