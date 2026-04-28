function nodeListToArray(nodeList) {
  return Array.prototype.slice.call(nodeList || []);
}

// Совместимое с IE переключение атрибута open у <details>.
function toggleDetailsOpen(detailsEl) {
  if (detailsEl.hasAttribute("open")) {
    detailsEl.removeAttribute("open");
  } else {
    detailsEl.setAttribute("open", "");
  }
}

// Аккордеон FAQ: синхронизирует кнопки +/- с состоянием <details>.
(function () {
  var faqItems = document.querySelectorAll(".faq-item");

  function syncToggleState(item) {
    var toggle = item.querySelector(".faq-item__toggle");
    var isOpen;
    if (!toggle) return;
    isOpen = item.hasAttribute("open");
    toggle.textContent = isOpen ? "−" : "+";
    toggle.setAttribute("aria-expanded", String(isOpen));
  }

  Array.prototype.forEach.call(faqItems, function (item) {
    var summary = item.querySelector(".faq-item__question");
    var toggle = item.querySelector(".faq-item__toggle");

    syncToggleState(item);
    if (!summary || !toggle) return;

    toggle.addEventListener("click", function (event) {
      event.preventDefault();
      toggleDetailsOpen(item);
      syncToggleState(item);
    });

    summary.addEventListener("click", function (event) {
      if (event.target === toggle) return;
      event.preventDefault();
      toggleDetailsOpen(item);
      syncToggleState(item);
    });
  });
})();

// Выпадающее меню в header: открытие по клику, закрытие вне меню и по Esc.
(function () {
  var header = document.querySelector(".site-header");
  var burger = document.querySelector(".site-header__burger");

  if (!header || !burger) return;

  function closeMobileMenu() {
    header.classList.remove("is-mobile-menu-open");
    burger.setAttribute("aria-expanded", "false");
  }

  burger.addEventListener("click", function () {
    var isOpen = header.classList.contains("is-mobile-menu-open");
    if (isOpen) {
      closeMobileMenu();
    } else {
      header.classList.add("is-mobile-menu-open");
      burger.setAttribute("aria-expanded", "true");
    }
  });

  document.addEventListener("click", function (event) {
    if (header.contains(event.target)) return;
    closeMobileMenu();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" || event.keyCode === 27) {
      closeMobileMenu();
    }
  });
})();

(function () {
  var navItems = nodeListToArray(document.querySelectorAll(".site-header__nav-item"));

  function closeAllMenus() {
    navItems.forEach(function (item) {
      item.classList.remove("is-open");
    });
  }

  if (!navItems.length) return;

  navItems.forEach(function (item) {
    var trigger = item.querySelector(".site-header__nav-link");
    if (!trigger) return;

    trigger.addEventListener("click", function (event) {
      var shouldOpen;
      event.preventDefault();
      shouldOpen = !item.classList.contains("is-open");
      closeAllMenus();
      if (shouldOpen) item.classList.add("is-open");
    });
  });

  document.addEventListener("click", function (event) {
    var clickedInside = navItems.some(function (item) {
      return item.contains(event.target);
    });
    if (!clickedInside) closeAllMenus();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" || event.keyCode === 27) {
      closeAllMenus();
    }
  });
})();

// Слайдер кейсов: переключает 3 видимые карточки и обновляет точки.
(function () {
  var slider = document.querySelector(".cases__slider");
  var prevBtn;
  var nextBtn;
  var cards;
  var dots;
  var slides;
  var activeIndex = 1;

  function mod(value, len) {
    return (value % len + len) % len;
  }

  // Безопасно получает текст из элементов карточки.
  function safeText(el) {
    return el && el.textContent ? el.textContent.trim() : "";
  }

  // Пересобирает разметку карточки в зависимости от роли (активная или боковая).
  function renderCard(card, data, className, isActive) {
    var descHtml = "";
    var linkHtml = "";

    if (isActive && data.desc) {
      descHtml = '<p class="case-card__desc">' + data.desc + "</p>";
    }
    if (isActive && data.linkHtml) {
      linkHtml = '<a class="case-card__link" href="' + data.linkHref + '">' + data.linkHtml + "</a>";
    }

    card.className = className;
    card.innerHTML =
      '<span class="case-card__tag">' +
      data.tag +
      "</span>" +
      '<h3 class="case-card__title">' +
      data.title +
      "</h3>" +
      descHtml +
      linkHtml;
  }

  // Раскладывает индексы данных по левому/центральному/правому слайду.
  function render() {
    var leftIndex = mod(activeIndex - 1, slides.length);
    var rightIndex = mod(activeIndex + 1, slides.length);

    renderCard(cards[0], slides[leftIndex], "case-card-one", false);
    renderCard(cards[1], slides[activeIndex], "case-card case-card--active", true);
    renderCard(cards[2], slides[rightIndex], "case-card-three", false);

    dots.forEach(function (dot, index) {
      if (index === activeIndex) {
        dot.classList.add("cases__dot--active");
      } else {
        dot.classList.remove("cases__dot--active");
      }
    });
  }

  if (!slider) return;

  prevBtn = slider.querySelector(".cases__arrow--left");
  nextBtn = slider.querySelector(".cases__arrow--right");
  cards = nodeListToArray(slider.querySelectorAll(".case-card-one, .case-card, .case-card-three"));
  dots = nodeListToArray(document.querySelectorAll(".cases__dots .cases__dot"));

  if (!prevBtn || !nextBtn || cards.length < 3) return;

  // Формирует начальные данные слайдов из текущего HTML.
  slides = cards.map(function (card) {
    var link = card.querySelector(".case-card__link");
    return {
      tag: safeText(card.querySelector(".case-card__tag")),
      title: safeText(card.querySelector(".case-card__title")),
      desc: safeText(card.querySelector(".case-card__desc")),
      linkHref: link ? (link.getAttribute("href") || "#") : "#",
      linkHtml: link ? link.innerHTML : "Читать кейс"
    };
  });

  // Обработчики навигации.
  prevBtn.addEventListener("click", function () {
    activeIndex = mod(activeIndex - 1, slides.length);
    render();
  });

  nextBtn.addEventListener("click", function () {
    activeIndex = mod(activeIndex + 1, slides.length);
    render();
  });

  dots.slice(0, slides.length).forEach(function (dot, index) {
    dot.addEventListener("click", function () {
      activeIndex = index;
      render();
    });
  });

  render();
})();

// Слайдер рекомендаций: на мобильном показывает одну карточку и переключает по точкам.
(function () {
  var section = document.querySelector(".recommend-choosing");
  var cards;
  var dots;
  var activeIndex = 0;

  function isMobileViewport() {
    if (window.matchMedia) {
      return window.matchMedia("(max-width: 640px)").matches;
    }
    return window.innerWidth <= 640;
  }

  function render() {
    var shouldUseSlider = isMobileViewport();

    if (!cards.length || !dots.length) return;

    if (!shouldUseSlider) {
      section.classList.remove("is-slider");
      cards.forEach(function (card) {
        card.classList.remove("is-active");
      });
      dots.forEach(function (dot) {
        dot.classList.remove("recommend-choosing__dot--active");
      });
      return;
    }

    section.classList.add("is-slider");
    activeIndex = (activeIndex % cards.length + cards.length) % cards.length;

    cards.forEach(function (card, index) {
      if (index === activeIndex) {
        card.classList.add("is-active");
      } else {
        card.classList.remove("is-active");
      }
    });

    dots.forEach(function (dot, index) {
      if (index === activeIndex) {
        dot.classList.add("recommend-choosing__dot--active");
      } else {
        dot.classList.remove("recommend-choosing__dot--active");
      }
    });
  }

  if (!section) return;

  cards = nodeListToArray(section.querySelectorAll(".recommend-card"));
  dots = nodeListToArray(section.querySelectorAll(".recommend-choosing__dot"));

  if (!cards.length || !dots.length) return;

  dots.slice(0, cards.length).forEach(function (dot, index) {
    dot.addEventListener("click", function () {
      activeIndex = index;
      render();
    });
  });

  window.addEventListener("resize", render);
  render();
})();

// Слайдер блока "Что входит в услугу": на мобильном переключает 2 карточки по точкам.
(function () {
  var section = document.querySelector(".service-includes");
  var cards;
  var dots;
  var activeIndex = 0;

  function isMobileViewport() {
    if (window.matchMedia) {
      return window.matchMedia("(max-width: 640px)").matches;
    }
    return window.innerWidth <= 640;
  }

  function render() {
    var shouldUseSlider = isMobileViewport();

    if (!cards.length || !dots.length) return;

    if (!shouldUseSlider) {
      section.classList.remove("is-slider");
      cards.forEach(function (card) {
        card.classList.remove("is-active");
      });
      dots.forEach(function (dot) {
        dot.classList.remove("service-includes__dot--active");
      });
      return;
    }

    section.classList.add("is-slider");
    activeIndex = (activeIndex % cards.length + cards.length) % cards.length;

    cards.forEach(function (card, index) {
      if (index === activeIndex) {
        card.classList.add("is-active");
      } else {
        card.classList.remove("is-active");
      }
    });

    dots.forEach(function (dot, index) {
      if (index === activeIndex) {
        dot.classList.add("service-includes__dot--active");
      } else {
        dot.classList.remove("service-includes__dot--active");
      }
    });
  }

  if (!section) return;

  cards = nodeListToArray(section.querySelectorAll(".service-card"));
  dots = nodeListToArray(section.querySelectorAll(".service-includes__dot"));

  if (!cards.length || !dots.length) return;

  dots.slice(0, cards.length).forEach(function (dot, index) {
    dot.addEventListener("click", function () {
      activeIndex = index;
      render();
    });
  });

  window.addEventListener("resize", render);
  render();
})();