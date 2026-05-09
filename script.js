let audioActivado = false;
let alarmaActiva = false;
let intervaloAlarma ;
// notificacion


Notification.requestPermission()
.then((permiso)=>{

    console.log("Permiso:", permiso);

});
// función notificación 
function mostrarNotificacion(titulo, mensaje){

    if(Notification.permission === "granted"){

        let noti = new Notification(titulo,{

            body: mensaje,

            icon:"icons/icon-192.png",

            vibrate:[1000,500,1000]

        });

        noti.onclick = ()=>{

            window.focus();

        };

    }

}

function activarAudio(){

    audioActivado = true;

    hablar("Audio activado correctamente");

}
let recordatorios = JSON.parse(localStorage.getItem("recordatorios")) || [];

mostrarRecordatorios();

Notification.requestPermission();

function guardarRecordatorio(){

    let nombre = document.getElementById("nombre").value;
    let medicamento = document.getElementById("medicamento").value;
    let hora = document.getElementById("hora").value;

    if(nombre === "" || medicamento === "" || hora === ""){
        alert("Completa todos los campos");
        return;
    }

    let nuevo = {
        nombre,
        medicamento,
        hora
    };

    recordatorios.push(nuevo);

    localStorage.setItem(
        "recordatorios",
        JSON.stringify(recordatorios)
    );

    mostrarRecordatorios();

    limpiarInputs();
}

function mostrarRecordatorios(){

    let lista = document.getElementById("lista");

    lista.innerHTML = "";

    recordatorios.forEach((r,index)=>{

        lista.innerHTML += `
            <div class="card">
                <h3>${r.nombre}</h3>
                <p>💊 ${r.medicamento}</p>
                <p>⏰ ${r.hora}</p>

                <button onclick="eliminar(${index})">
                    Eliminar
                </button>
            </div>
        `;
    });
}

function eliminar(index){

    recordatorios.splice(index,1);

    localStorage.setItem(
        "recordatorios",
        JSON.stringify(recordatorios)
    );

    mostrarRecordatorios();
}

function limpiarInputs(){

    document.getElementById("nombre").value = "";
    document.getElementById("medicamento").value = "";
    document.getElementById("hora").value = "";
}

function hablar(texto){

    if(!audioActivado) return;

    let mensaje = new SpeechSynthesisUtterance(texto);

    mensaje.lang = "es-ES";

    mensaje.volume = 1;

    mensaje.rate = 1;

    mensaje.pitch = 1;

    speechSynthesis.speak(mensaje);
}
function iniciarAlarma(nombre, medicamento){

    if(alarmaActiva) return;

    alarmaActiva = true;

    intervaloAlarma = setInterval(()=>{

        hablar(
            `Hola ${nombre}, tienes que tomar tu medicamento ${medicamento} por favor`
        );
        navigator.vibrate([1000,500,1000]);

    },5000);

}

setInterval(()=>{

    let ahora = new Date();

    let horas = ahora.getHours().toString().padStart(2,"0");
    let minutos = ahora.getMinutes().toString().padStart(2,"0");

    let horaActual = `${horas}:${minutos}`;

    recordatorios.forEach((r)=>{

        if(r.hora === horaActual){

           iniciarAlarma(r.nombre, r.medicamento);

            mostrarNotificacion(
             "💊 Hora de tu medicamento",
            `${r.nombre}, toma ${r.medicamento}`
      );
        }
    });

},60000);

if("serviceWorker" in navigator){

    navigator.serviceWorker.register("sw.js");
}
setTimeout(()=>{

    hablar("Prueba de audio funcionando");

},3000);
function detenerAlarma(){

    alarmaActiva = false;

    clearInterval(intervaloAlarma);

    speechSynthesis.cancel();

}