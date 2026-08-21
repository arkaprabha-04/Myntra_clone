let bagItems = [];
let bagItemObjects = [];

if (document.readyState === "loading") {
   document.addEventListener("DOMContentLoaded", onload);
} else {
   onload();
}

function onload() {
   bagItems = getBagItems();
   loadBagItems();
   displayBagItems();
   displayBagSummary();
   displayBagIcon();
}

function getBagItems() {
   try {
       const rawBagItems = localStorage.getItem("bagItems");
       if (!rawBagItems) {
           return [];
       }

       const storedBagItems = JSON.parse(rawBagItems);
       if (!Array.isArray(storedBagItems)) {
           return [];
       }

       return [...new Set(storedBagItems.map((itemId) => String(itemId)).filter(Boolean))];
   } catch (error) {
       return [];
   }
}

function saveBagItems() {
   try {
       localStorage.setItem("bagItems", JSON.stringify(bagItems));
   } catch (error) {
       // Storage is unavailable or blocked; ignore to keep bag interactions resilient.
   }
}

function loadBagItems() {
   if (!Array.isArray(items)) {
       bagItemObjects = [];
       return;
   }

   bagItemObjects = items.filter((item) => item && bagItems.includes(String(item.id)));
}

function displayBagSummary() {
   const bagSummaryElement = document.querySelector(".bag-summary");
   if (!bagSummaryElement) {
       return;
   }

   const totalMRP = bagItemObjects.reduce((sum, item) => sum + (Number(item?.original_price) || 0), 0);
   const totalDiscount = bagItemObjects.reduce(
       (sum, item) => sum + ((Number(item?.original_price) || 0) - (Number(item?.current_price) || 0)),
       0
   );
   const totalItems = bagItemObjects.length;
   const convenienceFee = totalItems > 0 ? 99 : 0;
   const finalPayment = totalMRP - totalDiscount + convenienceFee;

   if (totalItems === 0) {
       bagSummaryElement.innerHTML = `
           <div class="bag-details-container empty-bag-summary">
               <div class="price-header">PRICE DETAILS (0 items)</div>
               <p>Your bag is empty. Add a few products to see your total here.</p>
               <a class="shop-now-link" href="index.html">Continue shopping</a>
           </div>
       `;
       return;
   }

   bagSummaryElement.innerHTML = `<div class="bag-details-container">
           <div class="price-header">PRICE DETAILS (${totalItems} items)</div>
           <div class="price-item">
             <span class="price-item-tag">Total MRP</span>
             <span class="price-item-value">Rs ${totalMRP}</span>
           </div>
           <div class="price-item">
             <span class="price-item-tag">Discount on MRP</span>
             <span class="price-item-value priceDetail-base-discount">-Rs ${totalDiscount}</span>
           </div>
           <div class="price-item">
             <span class="price-item-tag">Convenience Fee</span>
             <span class="price-item-value">Rs ${convenienceFee}</span>
           </div>
           <hr>
           <div class="price-footer">
             <span class="price-item-tag">Total Amount</span>
             <span class="price-item-value">Rs ${finalPayment}</span>
           </div>
         </div>
         <button class="btn-place-order">
           <div class="css-xjhrni">PLACE ORDER</div>
         </button>`;
}

function displayBagItems() {
   const containerElement = document.querySelector(".bag-items-container");
   if (!containerElement) {
       return;
   }

   if (!Array.isArray(bagItemObjects) || bagItemObjects.length === 0) {
       containerElement.innerHTML = `
           <div class="empty-state empty-bag-state">
               <h2>Your bag is empty</h2>
               <p>Looks like you haven’t added any products yet.</p>
               <a href="index.html" class="shop-now-link">Shop now</a>
            </div>
       `;
       return;
   }

   const innerHTML = bagItemObjects.map((bagItem) => generateItemsHTML(bagItem)).join("");
   containerElement.innerHTML = innerHTML;
}

function removeFromBag(itemId) {
   bagItems = bagItems.filter((bagItemId) => String(bagItemId) !== String(itemId));
   saveBagItems();
   loadBagItems();
   displayBagItems();
   displayBagIcon();
   displayBagSummary();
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

function generateItemsHTML(item) {
   const product = item || {};
   const itemName = product.item_name || "Product";
   const imageSrc = product.image || `images/${product.id}.jpg`;

   return `<div class="bag-item-container">
           <div class="item-left-part">
             <img class="bag-item-img" src="${imageSrc}" alt="${itemName}">
           </div>
           <div class="item-right-part">
             <div class="company">${product.company || "Myntra"}</div>
             <div class="item-name">${itemName}</div>
             <div class="price-container">
               <span class="current-price">Rs ${product.current_price || 0}</span>
               <span class="original-price">Rs ${product.original_price || 0}</span>
               <span class="discount-percentage">(${product.discount_percentage || 0}% OFF)</span>
             </div>
             <div class="return-period">
               <span class="return-period-days">${product.return_period || 0}</span> return available
             </div>
             <div class="delivery-details">
               Delivery by
               <span class="delivery-details-days">${product.delivery_date || "TBD"}</span>
             </div>
           </div>

           <button class="remove-from-cart" type="button" aria-label="Remove ${itemName}" onclick="removeFromBag(${product.id})">×</button>
         </div>`;
}
