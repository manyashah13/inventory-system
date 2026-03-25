// Cart Management Functions

// Update cart count in navbar
function updateCartCount() {
    fetch('/user/cart/count')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                const cartBadge = document.querySelector('.icon-badge .badge');
                if (cartBadge) {
                    cartBadge.textContent = data.count;
                    if (data.count === 0) {
                        cartBadge.style.display = 'none';
                    } else {
                        cartBadge.style.display = 'flex';
                    }
                }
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
                const wishlistBadges = document.querySelectorAll('.icon-badge .badge');
                if (wishlistBadges.length > 0) {
                    // Update wishlist badge
                    wishlistBadges[0].textContent = data.count;
                    if (data.count === 0) {
                        wishlistBadges[0].style.display = 'none';
                    } else {
                        wishlistBadges[0].style.display = 'flex';
                    }
                }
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
        alert('Invalid product');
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

// Toast Notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type === 'success' ? 'success' : type === 'error' ? 'danger' : 'info'} alert-dismissible fade show`;
    notification.style.position = 'fixed';
    notification.style.top = '80px';
    notification.style.right = '20px';
    notification.style.zIndex = '10000';
    notification.style.width = '300px';
    notification.setAttribute('role', 'alert');

    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;

    document.body.appendChild(notification);

    // Auto remove after 4 seconds
    setTimeout(() => {
        notification.remove();
    }, 4000);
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
    showNotification,
    formatPrice,
    getUrlParameter,
    debounce
};
