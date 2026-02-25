const selectCategorias = document.querySelector('#categorias');
const resultado = document.querySelector('#resultado');
const modal = new bootstrap.Modal('#modal', {});

if(selectCategorias) {
    selectCategorias.addEventListener('change', seleccionarCategoria);
    obtenerCategoria();
}

const favoritoDiv = document.querySelector('.favoritos');
if(favoritoDiv) {
    obtenerFavoritos();
}

//Obtiene las categorias de la api 
function obtenerCategoria() {
    const url = 'https://www.themealdb.com/api/json/v1/1/categories.php';
    fetch(url)
        .then(respuesta => respuesta.json())
        .then(resultado => mostrarCategorias(resultado.categories))
};

//Muestra las categorias obtenidas en las option del select 
function mostrarCategorias(categorias = []) {
    categorias.map(categoria => {
        const {strCategory} = categoria;
        const option = document.createElement('OPTION');
        option.value = strCategory;
        option.textContent = strCategory;
        selectCategorias.appendChild(option);
    });
};

//Optiene el valor del select y lo manda a la api para optener las recetas de la categoria 
function seleccionarCategoria(e) {
    const categoria = e.target.value;
    const url = `https://www.themealdb.com/api/json/v1/1/filter.php?c=${categoria}`;
    fetch(url)
        .then(respuesta => respuesta.json())
        .then(resultado => mostrarRecestas(resultado.meals))
};

//Crea una card por cada receta y las muestra  
function mostrarRecestas(recetas = []) {
    limpiarHTML(resultado);

    const heading = document.createElement('H2');
    heading.classList.add('text-center', 'text-black', 'my-5');
    heading.textContent = recetas.length ? 'Resultado': 'No hay resultados';
    resultado.appendChild(heading);

    recetas.map(receta => {
        const {idMeal, strMeal, strMealThumb} = receta;

        const recetaContenedor = document.createElement('DIV');
        recetaContenedor.classList.add('col-md-4');
        
        const recetaCard = document.createElement('DIV');
        recetaCard.classList.add('card', 'mb-4');
        
        const recetaImagen = document.createElement('IMG');
        recetaImagen.classList.add('card-img-top');
        recetaImagen.alt = `Imegen de la receta ${strMeal ?? receta.titulo}`;
        recetaImagen.src = strMealThumb ?? receta.img;

        const recetaCardBody = document.createElement('DIV');
        recetaCardBody.classList.add('card-body');

        const recetaHeading = document.createElement('H3');
        recetaHeading.classList.add('card-title', 'mb-3');
        recetaHeading.textContent = strMeal ?? receta.titulo;

        const recetaButton = document.createElement('BUTTON');
        recetaButton.classList.add('btn', 'btn-danger', 'w-100');
        recetaButton.textContent = 'Ver Receta';
        recetaButton.onclick = function() {
            seleccionarReceta(idMeal ?? receta.id);
        };

        recetaCardBody.appendChild(recetaHeading);
        recetaCardBody.appendChild(recetaButton);

        recetaCard.appendChild(recetaImagen);
        recetaCard.appendChild(recetaCardBody);

        recetaContenedor.appendChild(recetaCard);

        resultado.appendChild(recetaContenedor);
    });
};

//Manda el id de la receta seleccionada a la api y regresa ingredientes y proceso   
function seleccionarReceta(id) {
    const url = `https://themealdb.com/api/json/v1/1/lookup.php?i=${id}`
    fetch(url)
        .then(respuesta => respuesta.json())
        .then(resultado => mostrarRecetaModal(resultado.meals[0]))
};

//Muestra la receta en el modal
function mostrarRecetaModal(receta) {
    const {idMeal, strInstructions, strMeal, strMealThumb} = receta;

    const modalTitle = document.querySelector('.modal .modal-title');
    const modalBody = document.querySelector('.modal .modal-body');

    modalTitle.textContent = strMeal;
    modalBody.innerHTML = `
        <img class="img-fluid" src="${strMealThumb}" alt="${strMeal}"/>
        <h3 class="my-3">Instrucciones</h3>
        <p>${strInstructions}</p>
        <h3 class="my-3">Ingredientes y cantidades</h3>
    `;

    const listGroup = document.createElement('UL');
    listGroup.classList.add('list-group');

    for(let i = 1; i <= 20; i++) {
        if(receta[`strIngredient${i}`]) {
            const ingrediente = receta[`strIngredient${i}`];
            const cantidad = receta[`strMeasure${i}`];

            const ingredienteLi = document.createElement('LI');
            ingredienteLi.classList.add('list-group-item'); 
            ingredienteLi.textContent = `${ingrediente} - ${cantidad}`;

            listGroup.appendChild(ingredienteLi);
        };
    };

    modalBody.appendChild(listGroup);

    const modalFooter = document.querySelector('.modal-footer');
    limpiarHTML(modalFooter);

    const btnFavorito = document.createElement('BUTTON');
    btnFavorito.classList.add('btn', 'btn-danger', 'col');
    btnFavorito.textContent = existeStorage(idMeal) ? 'Eliminar Favorito' : 'Guardar Favorito';
    btnFavorito.onclick = function() {
        if(existeStorage(idMeal)) {
            eliminarFavorito(idMeal);
            btnFavorito.textContent = 'Guardar Favorito';
            mostrarToast('Eliminado correctamente');
            return
        }
        agregarFavorito({
            id: idMeal,
            titulo: strMeal,
            img: strMealThumb
        });
        btnFavorito.textContent = 'Eliminar Favorito';
        mostrarToast('Agregado Correctamente');
    };

    const btnCerrar = document.createElement('BUTTON');
    btnCerrar.classList.add('btn', 'btn-secondary', 'col');
    btnCerrar.textContent = 'Cerrar';
    btnCerrar.onclick = function() {
        modal.hide();
    };

    modalFooter.appendChild(btnFavorito);
    modalFooter.appendChild(btnCerrar);

    modal.show();
};

function agregarFavorito(receta) {
    const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];
    localStorage.setItem('favoritos', JSON.stringify([...favoritos, receta]));
};

function eliminarFavorito(id) {
    const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];
    const nuevoFavoritos = favoritos.filter(favorito => favorito.id != id); 
    localStorage.setItem('favoritos', JSON.stringify(nuevoFavoritos));
};

function existeStorage(id) {
    const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];
    return favoritos.some(favorito => favorito.id === id);
};

function mostrarToast(mensaje) {
    const toastDiv = document.querySelector('#toast');
    const toastBody = document.querySelector('.toast-body');
    const toast = new bootstrap.Toast(toastDiv);
    toastBody.textContent = mensaje;
    toast.show();
};

function obtenerFavoritos() {
    const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];
    if(favoritos.length) {
        return mostrarRecestas(favoritos);
    }

    const noFavorito = document.createElement('P');
    noFavorito.classList.add('fs-4', 'text-center', 'font-bold', 'mt-5');
    noFavorito.textContent = 'No hay favoritos aun';
    favoritoDiv.appendChild(noFavorito);


};

//Funcion que limpia el HTML
function limpiarHTML(selector) {
    while(selector.firstChild) {
        selector.removeChild(selector.firstChild);
    }
};

