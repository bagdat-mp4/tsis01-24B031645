/* boot.js — runs first (not deferred). Marks that JavaScript works, so CSS may hide content
   for animations only when it will also be revealed again (review finding R-01). */
document.documentElement.classList.add("js");
