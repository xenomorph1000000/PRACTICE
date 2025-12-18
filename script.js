document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
        document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        currentTab = item.textContent.trim().toLowerCase();
        updateFiles();
    });
});

const filterButtons = document.querySelectorAll('.filter-btn');
const fileCards = Array.from(document.querySelectorAll('.file-card'));
const searchInput = document.querySelector('.search input');
const noResults = document.querySelector('.no-results');
const sortSelect = document.querySelector('.sort select');
const filesGrid = document.querySelector('.files-grid');
const modalOverlay = document.getElementById('modal-overlay');
const modal = document.getElementById('modal');
const modalClose = document.getElementById('modal-close');
const modalFilePreview = document.getElementById('modal-file-preview');
const modalFileInfo = document.getElementById('modal-file-info');
const addToFavorites = document.getElementById('add-to-favorites');
const addToTrash = document.getElementById('add-to-trash');

fileCards.forEach((card, index) => {
    card.dataset.originalIndex = index;
    card.dataset.status = 'all'; // По умолчанию все в "все файлы"
    card.dataset.favorite = 'false'; // Не в избранном
});

let currentFilter = 'all';
let searchText = '';
let currentSort = 'default';
let currentTab = 'все файлы'; // Текущая вкладка

function parseDate(card) {
    const dateStr = card.getAttribute('data-date');
    return new Date(dateStr).getTime();
}

function sortCards(cards) {
    return cards.sort((a, b) => {
        if (currentSort === 'default') {
            return a.dataset.originalIndex - b.dataset.originalIndex;
        } else {
            const timeA = parseDate(a);
            const timeB = parseDate(b);
            if (currentSort === 'newest') {
                return timeB - timeA;
            } else if (currentSort === 'oldest') {
                return timeA - timeB;
            }
        }
        return 0;
    });
}

function updateFiles() {
    let visibleCards = [];
    fileCards.forEach(card => {
        const type = card.getAttribute('data-type');
        const title = card.querySelector('.file-info h3').textContent.toLowerCase();
        const status = card.dataset.status;
        const isFavorite = card.dataset.favorite === 'true';
        const matchesFilter = currentFilter === 'all' || type === currentFilter;
        const matchesSearch = title.includes(searchText);
        let matchesTab = false;

        if (currentTab === 'все файлы' && status === 'all') {
            matchesTab = true;
        } else if (currentTab === 'избранное' && isFavorite) {
            matchesTab = true;
        } else if (currentTab === 'корзина' && status === 'trash') {
            matchesTab = true;
        }

        if (matchesTab && matchesFilter && matchesSearch) {
            visibleCards.push(card);
        }
    });

    visibleCards = sortCards(visibleCards);

    fileCards.forEach(card => {
        if (card.parentNode === filesGrid) {
            filesGrid.removeChild(card);
        }
    });

    if (visibleCards.length === 0) {
        noResults.style.display = 'block';
    } else {
        noResults.style.display = 'none';
        visibleCards.forEach((card, index) => {
            filesGrid.insertBefore(card, noResults);
            card.classList.remove('hidden');
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            card.style.animation = 'none';
            setTimeout(() => {
                card.offsetHeight;
                card.style.animation = 'fadeInUp 0.7s ease-out forwards';
            }, index * 150);
        });
    }

    const hiddenCards = fileCards.filter(card => !visibleCards.includes(card));
    hiddenCards.forEach(card => {
        filesGrid.appendChild(card);
        card.classList.add('hidden');
    });
}

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.getAttribute('data-filter');
        updateFiles();
    });
});

searchInput.addEventListener('input', () => {
    searchText = searchInput.value.toLowerCase();
    updateFiles();
});

sortSelect.addEventListener('change', () => {
    const value = sortSelect.value;
    if (value === 'По умолчанию') {
        currentSort = 'default';
    } else if (value === 'Сначала новые') {
        currentSort = 'newest';
    } else if (value === 'Сначала старые') {
        currentSort = 'oldest';
    }
    updateFiles();
});

// Модальное окно и клики на карточки
let currentCard = null;

fileCards.forEach(card => {
    card.addEventListener('click', () => {
        // Убрали условие, теперь модал открывается везде
        currentCard = card;

        // Копируем содержимое в модал
        modalFilePreview.innerHTML = card.querySelector('.file-preview').innerHTML;
        modalFileInfo.innerHTML = card.querySelector('.file-info').innerHTML;

        // Изменяем текст кнопок в зависимости от статуса
        if (currentCard.dataset.favorite === 'true') {
            addToFavorites.textContent = 'Убрать из избранного';
        } else {
            addToFavorites.textContent = 'Добавить в избранное';
        }

        if (currentCard.dataset.status === 'trash') {
            addToTrash.textContent = 'Убрать из корзины'; 
        } else {
            addToTrash.textContent = 'Добавить в корзину';
        }

        // Показываем модал
        modalOverlay.classList.add('active');
        modal.classList.add('active');
    });
});

modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', closeModal);

function closeModal() {
    modalOverlay.classList.remove('active');
    modal.classList.remove('active');
    currentCard = null;
}

addToFavorites.addEventListener('click', () => {
    if (currentCard) {
        const isFavorite = currentCard.dataset.favorite === 'true';
        currentCard.dataset.favorite = isFavorite ? 'false' : 'true';
        updateFiles();
        closeModal();
    }
});

addToTrash.addEventListener('click', () => {
    if (currentCard) {
        const isInTrash = currentCard.dataset.status === 'trash';
        if (isInTrash) {
            currentCard.dataset.status = 'all';
        } else {
            currentCard.dataset.status = 'trash';
            currentCard.dataset.favorite = 'false'; // Убираем из избранного, если был
        }
        updateFiles();
        closeModal();
    }
});