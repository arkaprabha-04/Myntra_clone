let bagItems = [];

if (document.readyState === "loading") {
   document.addEventListener("DOMContentLoaded", onload);
} else {
   onload();
}

function onload() {
   bagItems = getBagItems();
   const searchInput = document.querySelector(".search_input");

   if (searchInput) {
       searchInput.addEventListener("input", (event) => {
           displayItems(event.target.value);
       });
   }

   displayItems();
   displayBagIcon();
}

function getBagItems() {
   try {
       const rawBagItems = localStorage.getItem("bagItems");
       if (!rawBagItems) {
           return [];
       }

       const storedBagItems = JSON.parse(rawBagItems);
       return Array.isArray(storedBagItems) ? [...new Set(storedBagItems.map((itemId) => String(itemId)).filter(Boolean))] : [];
   } catch (error) {
       return [];
   }
}

function saveBagItems() {
   try {
       localStorage.setItem("bagItems", JSON.stringify(bagItems));
   } catch (error) {
       // Storage can be blocked in some browser contexts; gracefully ignore it.
   }
}

function addToBag(itemId) {
   const id = String(itemId);

   if (!bagItems.includes(id)) {
       bagItems.push(id);
       saveBagItems();
   }

   displayBagIcon();
   refreshAddToBagButtons();
}

function refreshAddToBagButtons() {
   const addToBagButtons = document.querySelectorAll(".add_to_bag");

   addToBagButtons.forEach((button) => {
       const itemId = button.dataset.itemId;
       const isAdded = bagItems.includes(String(itemId));

       button.disabled = isAdded;
       button.textContent = isAdded ? "Added to Bag" : "Add to Bag";
       button.classList.toggle("added", isAdded);
   });
}

function displayBagIcon() {
   const bagCountElement = document.querySelector(".bag-count");

   if (!bagCountElement) {
       return;
   }

   if (bagItems.length > 0) {
       bagCountElement.style.visibility = "visible";
       bagCountElement.innerText = String(bagItems.length);
   } else {
       bagCountElement.style.visibility = "hidden";
       bagCountElement.innerText = "0";
   }
}

function displayItems(searchTerm = "") {
   const itemsContainerElement = document.querySelector(".items_container");
   if (!itemsContainerElement) {
       return;
   }

   if (!Array.isArray(items)) {
       itemsContainerElement.innerHTML = '<div class="empty-state">No products available.</div>';
       return;
   }

   const normalizedSearchTerm = searchTerm.trim().toLowerCase();
   const filteredItems = normalizedSearchTerm
       ? items.filter((item) => `${item.company} ${item.item_name}`.toLowerCase().includes(normalizedSearchTerm))
       : items;

   if (filteredItems.length === 0) {
       itemsContainerElement.innerHTML = '<div class="empty-state">No products match your search.</div>';
       return;
   }

   const innerHtmlStr = filteredItems.map((item) => {
       const isAdded = bagItems.includes(String(item.id));

       return `<div class="item_container">
           <img class="image" src="${item.image || `images/${item.id}.jpg`}" alt="${item.item_name}">
           <div class="rating">${item.rating?.stars ?? 0}🌟 | ${item.rating?.count ?? 0}</div>
           <div class="company">${item.company}</div>
           <div class="item_name">${item.item_name}</div>
           <div class="price">
               <span class="current_price">Rs ${item.current_price}</span>
               <span class="original_price">Rs ${item.original_price}</span>
               <span class="discount_percentage">${item.discount_percentage}% off</span>
           </div>
           <button class="add_to_bag ${isAdded ? "added" : ""}" data-item-id="${item.id}" onclick="addToBag(${item.id})" ${isAdded ? "disabled" : ""}>
               ${isAdded ? "Added to Bag" : "Add to Bag"}
           </button>
       </div>`;
   }).join("");

   itemsContainerElement.innerHTML = innerHtmlStr;
}

