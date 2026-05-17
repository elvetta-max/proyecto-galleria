const categorySection = document.querySelector('#categorySection')
const imageListSection = document.querySelector('#imageListSection')
const favSection = document.querySelector('#favSection');
const categoryDiv = document.querySelector('#categorias')
const categoryImageList = document.querySelector('#categoryImageList')
const categoryTitle = document.querySelector('#categoryTitle')
const pageNumber = document.querySelector('#pageNumber')
const favContainer = document.querySelector('.favoritos');
const portraitFilter = document.querySelector('#portrait')
const fragment = document.createDocumentFragment()
const selectedCategory = document.querySelector('#categoryTitle')

const apiKey = 'Em7z5CF9nzl6F8mbliMh8HT1xFCqrorEb2ILTOWKIbIqLOtBHxj5SS1f';
const categories = ['Tigers', 'Travels', 'Nature', 'Sport'];

let currentCategory = '';
let currentOrientation = 'landscape';
let currentPage = 1;

const toggleViews = (showSection) => {
    categorySection.classList.add('hidden');
    imageListSection.classList.add('hidden')

    if (showSection === 'categories') {
        categorySection.classList.remove('hidden')
    } else if (showSection === 'gallery') {
        imageListSection.classList.remove('hidden');
    }
};

const getImagesFromPexels = async (category, orientation = 'landscape', page = 1, perPage = 12) => {
    const url = `https://api.pexels.com/v1/search?query=${category}&orientation=${orientation}&page=${page}&per_page=${perPage}`;

    try {
        const res = await fetch(url, { headers: { Authorization: apiKey } });
        if (!res.ok) throw new Error('error conexion api');
        const data = await res.json()
        return data.photos;
    } catch (error) {
        console.error(error.message);
        return [];
    }
};

const showGalleryImages = async (category, orientation = 'landscape', page = 1, perPage = 12) => {
    try {
        const photos = await getImagesFromPexels(category, orientation, page, perPage);
        renderGalleryImages(photos, category, page, orientation)
        currentCategory = category;
        currentOrientation = orientation;
        currentPage = page;
    } catch (error) {
        console.error(error.message)
    }
}

const showCategories = async (categoryList) => {
    try {
        const promises = categoryList.map(async (category) => {
            const photos = await getImagesFromPexels(category, 'landscape', 1, 1)
            return { category: category, coverImage: photos[0] };
        });

        const categoriesInfo = await Promise.all(promises);


        renderCategoriesList(categoriesInfo);
    } catch (error) {
        console.error(error.message);
    }
};

const renderCategoriesList = (categoriesInfo) => {
    toggleViews('categories');
    categoryDiv.textContent = '';

    categoriesInfo.forEach((item) => {
        if (!item.coverImage) return;

        const article = document.createElement('article');
        const div = document.createElement('div')
        const img = document.createElement('img')
        const h2 = document.createElement('h2')

        div.classList.add('imagenContainer')
        h2.textContent = item.category;
        img.src = item.coverImage.src.medium;
        img.alt = item.category;
        img.dataset.category = item.category;
        img.classList.add('categoryImage');

        div.append(img)
        article.append(div, h2)
        fragment.append(article)
    })
    categoryDiv.append(fragment)

}

const renderGalleryImages = (imageList, category, page, orientation) => {
    toggleViews('gallery');
    categoryImageList.textContent = '';
    categoryTitle.textContent = category;
    pageNumber.textContent = page;

    imageList.forEach(image => {
        const { alt, src: { original: url }, id } = image;
        const article = document.createElement('article')
        const div = document.createElement('div')
        const img = document.createElement('img');
        const favBtn = document.createElement('button')
        const imageTitle = document.createElement('p');

        favBtn.textContent = '❤️';
        favBtn.classList.add('fav-btn')
        favBtn.dataset.imageId = id;
        favBtn.dataset.imageSrc = url;

        let title = alt ? alt.split(',').shift() : 'imagen';
        favBtn.dataset.imageAlt = title;

        div.classList.add('imagenContainer')
        img.src = url;
        img.alt = title;

        favBtn.dataset.orientation = orientation;

        imageTitle.textContent = title;

        div.append(img, favBtn)
        article.append(div, imageTitle)
        fragment.append(article)
    })
    categoryImageList.append(fragment)
}

const showFavoriteImages = () => {
    const favs = getFavImages();
    favContainer.textContent = '';

    if (favs.length === 0) {
        favSection.classList.add('hidden');
        return;
    }

    favSection.classList.remove('hidden');

    favs.forEach(fav => {
        const article = document.createElement('article');
        const div = document.createElement('div')
        const img = document.createElement('img');
        const removeBtn = document.createElement('button')
        const imageTitle = document.createElement('p')

        div.classList.add('imagenContainer')
        img.src = fav.src;
        img.alt = fav.alt;

        removeBtn.textContent = '❌';
        removeBtn.classList.add('remove-fav-btn');
        removeBtn.dataset.favId = fav.id;

        imageTitle.textContent = fav.alt

        div.append(img, removeBtn)
        article.append(div, imageTitle)
        favContainer.append(article);
    })
}

const getFavImages = () => {
    const data = localStorage.getItem('favs')
    return data ? JSON.parse(data) : [];
}

const setFavImage = (imageData) => {
    const favImg = {
        src: imageData.src,
        alt: imageData.alt,
        orientation: imageData.orientation,
        id: Date.now()
    }

    const favs = getFavImages()
    const exist = favs.some(fav => fav.src === favImg.src)

    if (!exist) {
        favs.push(favImg);
        localStorage.setItem('favs', JSON.stringify(favs))
        showFavoriteImages()
    }
}

const removeFavImage = (id) => {
    let favs = getFavImages();
    favs = favs.filter(fav => fav.id != id)
    localStorage.setItem('favs', JSON.stringify(favs));
    showFavoriteImages()
}

const handleSearch = () => {
    const searchText = document.querySelector('#searchInput').value.trim();
    if (searchText) {
        showGalleryImages(searchText);
    }
}

document.addEventListener('click', (ev) => {
    // 
    if (ev.target.classList.contains('categoryImage')) {
        const category = ev.target.dataset.category;
        showGalleryImages(category);
    }

    if (ev.target.id === 'backHome') {
        showCategories(categories);
        if (portraitFilter) portraitFilter.checked = false;
    }

    if (ev.target.id === 'portrait') {

        const currentCategory = selectedCategory.textContent
        const orientation = ev.target.checked ? 'portrait' : 'landscape';
        if (currentCategory && currentCategory !== '') {
            showGalleryImages(currentCategory, orientation);
        }
    }

    if (ev.target.classList.contains('fav-btn')) {
        const imageData = {
            src: ev.target.dataset.imageSrc,
            alt: ev.target.dataset.imageAlt,
            orientation: ev.target.dataset.orientation
        }
        setFavImage(imageData);
    }

    if (ev.target.classList.contains('remove-fav-btn')) {
        const id = ev.target.dataset.favId;
        removeFavImage(id);
    }

    if (ev.target.id === 'nextPage') {
        const selectedCategory = document.querySelector('#categoryTitle').textContent;
        let nextPage = currentPage + 1;
        const orientation = document.querySelector('#portrait').checked ? 'portrait' : 'landscape';
        if (selectedCategory && selectedCategory !== '') {
            showGalleryImages(selectedCategory, orientation, nextPage);
        }
    }

    if (ev.target.id === 'prevPage') {
        const selectedCategory = document.querySelector('#categoryTitle').textContent;
        if (currentPage <= 1) {
            return
        } else {
            let prevPage = currentPage - 1;
            const orientation = document.querySelector('#portrait').checked ? 'portrait' : 'landscape';
            if (selectedCategory && selectedCategory !== '') {
                showGalleryImages(selectedCategory, orientation, prevPage);
            }
        }
    }

    if (ev.target.id === 'favButton') {
        toggleViews('none');
    }

    if (ev.target.id === 'buscar') {
        handleSearch()
    }
})


const runWebsite = async () => {
    await showCategories(categories);
    showFavoriteImages();
}

runWebsite();