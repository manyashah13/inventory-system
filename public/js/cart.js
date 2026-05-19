// Cart Management Functions

function renderHeaderBadge(linkId, badgeId, count) {
    const link = document.getElementById(linkId);
    if (!link) return;

    let badge = document.getElementById(badgeId);

    if (count > 0) {
        if (!badge) {
            badge = document.createElement('span');
            badge.className = 'badge';
            badge.id = badgeId;
            link.appendChild(badge);
        }
        badge.textContent = count;
        badge.style.display = 'flex';
    } else if (badge) {
        badge.remove();
    }
}

// Update cart count in navbar
function updateCartCount() {
    fetch('/user/cart/count')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                renderHeaderBadge('cartLink', 'cartBadge', Number(data.count || 0));
            }
        })
        .catch(error => console.error('Error updating cart count:', error));
}

// Update wishlist count in navbar
function updateWishlistCount() {
    fetch('/user/wishlist/count')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                renderHeaderBadge('wishlistLink', 'wishlistBadge', Number(data.count || 0));
            }
        })
        .catch(error => console.error('Error updating wishlist count:', error));
}

// Auto-update counts on page load
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    updateWishlistCount();
});

// Quick add to cart from product card
function quickAddToCart(productId, quantity = 1) {
    if (!productId) {
        showNotification('Invalid product', 'warning');
        return;
    }

    fetch('/user/cart/add', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            productId: productId,
            quantity: quantity
        })
    })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showNotification('Product added to cart!', 'success');
                updateCartCount();
            } else {
                showNotification(data.message || 'Error adding to cart', 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showNotification('Error adding to cart', 'error');
        });
}

// Keyboard Shortcut: Add to Cart (Ctrl+A on product page)
document.addEventListener('keydown', function(event) {
    if (event.ctrlKey && event.key === 'a') {
        const addToCartBtn = document.querySelector('.add-to-cart-btn:not(:disabled)');
        if (addToCartBtn) {
            event.preventDefault();
            addToCartBtn.click();
        }
    }
});

// Format Price
function formatPrice(price) {
    return '₹' + parseInt(price).toLocaleString('en-IN');
}

// Get URL Parameters
function getUrlParameter(name) {
    name = name.replace(/[\[]/, '\\[').replace(/[\]]/, '\\]');
    const regex = new RegExp('[\\?&]' + name + '=([^&#]*)');
    const results = regex.exec(location.search);
    return results === null ? '' : decodeURIComponent(results[1].replace(/\+/g, ' '));
}

// Debounce Function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Export functions for global use
window.cartUtils = {
    updateCartCount,
    updateWishlistCount,
    quickAddToCart,
    formatPrice,
    getUrlParameter,
    debounce
};
