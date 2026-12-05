import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from './services/api';
import './App.css';


const categories = [
  'All',
  'Starters',
  'Main Course',
  'Desserts',
  'Drinks',
];

function App() {

    // Menu data loaded from the backend
  const [menuItems, setMenuItems] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState('');

  // Main menu and navigation state
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchText, setSearchText] = useState('');
  const [vegetarianOnly, setVegetarianOnly] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Shopping cart and checkout state
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [notice, setNotice] = useState('');

  // Admin dashboard state
const [adminOpen, setAdminOpen] = useState(false);
const [adminLoading, setAdminLoading] = useState(false);
const [adminError, setAdminError] = useState('');
const [adminOrders, setAdminOrders] = useState([]);
const [adminReservations, setAdminReservations] = useState([]);
const [adminEvents, setAdminEvents] = useState([]);
const [adminMenuItems, setAdminMenuItems] = useState([]);
const [adminTab, setAdminTab] = useState('overview');

// Menu management form state
const [menuForm, setMenuForm] = useState({
  name: '',
  category: 'Main Course',
  description: '',
  ingredients: '',
  price: '',
  isVegetarian: false,
  isVegan: false,
  isAvailable: true,
  image: '',
});

const [editingMenuId, setEditingMenuId] = useState(null);
const [menuSaving, setMenuSaving] = useState(false);

  const [customer, setCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    orderType: 'Pickup',
    address: '',
  });

  // Reservation and private event state
  const [bookingType, setBookingType] = useState('table');

  const [bookingForm, setBookingForm] = useState({
    name: '',
    email: '',
    phone: '',
    date: '',
    time: '18:00',
    guests: '2',
    eventType: 'Birthday',
    requests: '',
  });

  const [bookings, setBookings] = useState([]);

  // Customer booking and order history
const [historyOpen, setHistoryOpen] = useState(false);
const [historyLoading, setHistoryLoading] = useState(false);
const [historyError, setHistoryError] = useState('');
const [orderHistory, setOrderHistory] = useState([]);
const [reservationHistory, setReservationHistory] = useState([]);
const [eventHistory, setEventHistory] = useState([]);

    // Login and registration state
    
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('savorUser')) || null;
    } catch {
      return null;
    }
  });

  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    password: '',
  });

  // Chatbot state
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');

  const [chatMessages, setChatMessages] = useState([
    {
      from: 'bot',
      text: 'Hi there! Welcome to Savor. Ask me about our menu, hours, delivery, or reservations.',
    },
  ]);

  // Update login and registration fields
  function updateAuthForm(event) {
    const { name, value } = event.target;

    setAuthForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  }

  // Register a new customer or log in an existing customer
  async function submitAuth(event) {
    event.preventDefault();
    setAuthLoading(true);
    setAuthError('');

    try {
      if (authMode === 'register') {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: JSON.stringify(authForm),
        });
      }

      // Login after registration to receive the JWT token
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: authForm.email,
          password: authForm.password,
        }),
      });

      localStorage.setItem('savorToken', data.token);
      localStorage.setItem('savorUser', JSON.stringify(data.user));

      setCurrentUser(data.user);
      setCustomer((current) => ({
        ...current,
        name: data.user.name,
        email: data.user.email,
      }));

      setAuthOpen(false);
      setAuthForm({ name: '', email: '', password: '' });
      setNotice(`Welcome to Savor, ${data.user.name}!`);
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setAuthLoading(false);
    }
  }

  // Log out and remove the saved login session
  function logout() {
    localStorage.removeItem('savorToken');
    localStorage.removeItem('savorUser');
    setCurrentUser(null);
    setNotice('You have been logged out.');
  }
// Load the logged-in customer's orders and bookings
async function loadHistory() {
  if (!localStorage.getItem('savorToken')) {
    setAuthMode('login');
    setAuthError('Please log in to view your history.');
    setAuthOpen(true);
    return;
  }

  setHistoryLoading(true);
  setHistoryError('');

  try {
    const [orders, reservations, events] = await Promise.all([
      apiRequest('/orders'),
      apiRequest('/reservations'),
      apiRequest('/events'),
    ]);

    setOrderHistory(orders);
    setReservationHistory(reservations);
    setEventHistory(events);
    setHistoryOpen(true);
  } catch (error) {
    setHistoryError(error.message);
    setHistoryOpen(true);
  } finally {
    setHistoryLoading(false);
  }
}
// Load all restaurant data for the admin dashboard
async function loadAdminDashboard() {
  if (!currentUser || currentUser.role !== 'admin') {
    return;
  }

  setAdminLoading(true);
  setAdminError('');

  try {
    const [orders, reservations, events, menu] = await Promise.all([
      apiRequest('/orders'),
      apiRequest('/reservations'),
      apiRequest('/events'),
      apiRequest('/menu'),
    ]);

    setAdminOrders(orders);
    setAdminReservations(reservations);
    setAdminEvents(events);
    setAdminMenuItems(menu);

    setAdminOpen(true);
  } catch (error) {
    setAdminError(error.message);
    setAdminOpen(true);
  } finally {
    setAdminLoading(false);
  }
}

// Update an order's status from the admin dashboard
async function updateAdminOrderStatus(orderId, status) {
  try {
    const data = await apiRequest(`/orders/${orderId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });

    // Update the order in the dashboard without reloading everything
    setAdminOrders((currentOrders) =>
      currentOrders.map((order) =>
        order._id === orderId ? data.order : order
      )
    );

    setNotice('Order status updated successfully!');
  } catch (error) {
    setNotice(error.message);
  }
}
// Approve or cancel a table reservation
async function updateReservationStatus(id, status) {
  try {
    const data = await apiRequest(`/reservations/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });

    setAdminReservations((current) =>
      current.map((item) =>
        item._id === id ? data.reservation : item
      )
    );

    setNotice('Reservation status updated!');
  } catch (error) {
    setNotice(error.message);
  }
}

// Approve or cancel a private event
async function updateEventStatus(id, status) {
  try {
    const data = await apiRequest(`/events/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });

    setAdminEvents((current) =>
      current.map((item) =>
        item._id === id ? data.event : item
      )
    );

    setNotice('Private event status updated!');
  } catch (error) {
    setNotice(error.message);
  }
}
// Update the menu form when an input changes
function handleMenuFormChange(event) {
  const { name, value, type, checked } = event.target;

  setMenuForm((current) => ({
    ...current,
    [name]: type === 'checkbox' ? checked : value,
  }));
}

// Clear the menu form after adding or editing
function resetMenuForm() {
  setMenuForm({
    name: '',
    category: 'Main Course',
    description: '',
    ingredients: '',
    price: '',
    isVegetarian: false,
    isVegan: false,
    isAvailable: true,
    image: '',
  });

  setEditingMenuId(null);
}

// Load an existing dish into the form for editing
function editMenuItem(item) {
  setEditingMenuId(item._id);

  setMenuForm({
    name: item.name,
    category: item.category,
    description: item.description,
    ingredients: (item.ingredients || []).join(', '),
    price: String(item.price),
    isVegetarian: item.isVegetarian,
    isVegan: item.isVegan,
    isAvailable: item.isAvailable,
  });
}

// Add a new dish or save changes to an existing dish
async function saveMenuItem(event) {
  event.preventDefault();
  setMenuSaving(true);

  try {
    const itemData = {
      ...menuForm,
      price: Number(menuForm.price),
      ingredients: menuForm.ingredients
        .split(',')
        .map((ingredient) => ingredient.trim())
        .filter(Boolean),
    };

    const isEditing = Boolean(editingMenuId);

    const data = await apiRequest(
      isEditing ? `/menu/${editingMenuId}` : '/menu',
      {
        method: isEditing ? 'PUT' : 'POST',
        body: JSON.stringify(itemData),
      }
    );

    const savedItem = data.item;

    // Update the dashboard and the customer-facing menu
    if (isEditing) {
      setAdminMenuItems((current) =>
        current.map((item) =>
          item._id === savedItem._id ? savedItem : item
        )
      );

      setMenuItems((current) =>
        current.map((item) =>
          item.id === savedItem._id
            ? {
                ...item,
                name: savedItem.name,
                category: savedItem.category,
                price: Number(savedItem.price),
                description: savedItem.description,
                image: savedItem.image || '',
                vegetarian: savedItem.isVegetarian,
              }
            : item
        )
      );
    } else {
      setAdminMenuItems((current) => [...current, savedItem]);

      setMenuItems((current) => [
        ...current,
        {
          id: savedItem._id,
          name: savedItem.name,
          category: savedItem.category,
          price: Number(savedItem.price),
          description: savedItem.description,
          image: savedItem.image || '',
          tag: 'Savor favourite',
          vegetarian: savedItem.isVegetarian,
        },
      ]);
    }

    resetMenuForm();
    setNotice(isEditing ? 'Dish updated successfully!' : 'Dish added successfully!');
  } catch (error) {
    setNotice(error.message);
  } finally {
    setMenuSaving(false);
  }
}

// Delete a dish from the database
async function deleteMenuItem(id) {
  if (!window.confirm('Are you sure you want to delete this dish?')) {
    return;
  }

  try {
    await apiRequest(`/menu/${id}`, {
      method: 'DELETE',
    });

    setAdminMenuItems((current) =>
      current.filter((item) => item._id !== id)
    );

    setMenuItems((current) =>
      current.filter((item) => item.id !== id)
    );

    setNotice('Dish deleted successfully!');
  } catch (error) {
    setNotice(error.message);
  }
}

    // Get available menu items from the backend when the page loads
  useEffect(() => {
    async function loadMenu() {
      try {
        setMenuLoading(true);
        setMenuError('');

        const data = await apiRequest('/menu');

        // Convert MongoDB fields into the format used by our menu cards
        const formattedItems = data.map((item) => ({
          id: item._id,
          name: item.name,
          category: item.category,
          price: Number(item.price),
          description: item.description,
          image: item.image || '',
          tag: item.tag || 'Savor favourite',
          vegetarian: item.isVegetarian,
        }));

        setMenuItems(formattedItems);
      } catch (error) {
        setMenuError(error.message);
      } finally {
        setMenuLoading(false);
      }
    }

    loadMenu();
  }, []);


  // Filter the menu by category, search text, and vegetarian preference.
  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCategory =
        activeCategory === 'All' ||
        item.category === activeCategory;

      const matchesSearch =
        item.name.toLowerCase().includes(searchText.toLowerCase()) ||
        item.description.toLowerCase().includes(searchText.toLowerCase());

      const matchesVegetarian =
        !vegetarianOnly || item.vegetarian;

      return (
        matchesCategory &&
        matchesSearch &&
        matchesVegetarian
      );
    });
  }, [menuItems,activeCategory, searchText, vegetarianOnly]);

  // Calculate cart item count and subtotal.
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  // Add an item to the cart.
  function addToCart(menuItem) {
    setCart((currentCart) => {
      const existingItem = currentCart.find(
        (item) => item.id === menuItem.id
      );

      if (existingItem) {
        return currentCart.map((item) =>
          item.id === menuItem.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...currentCart,
        { ...menuItem, quantity: 1 },
      ];
    });

    setNotice(`${menuItem.name} added to your cart`);

    setTimeout(() => {
      setNotice('');
    }, 2500);
  }

  // Increase or decrease an item's quantity.
  function changeQuantity(id, amount) {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item.id === id
            ? {
                ...item,
                quantity: item.quantity + amount,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  // Scroll to the menu section.
  function goToMenu() {
    document.getElementById('menu')?.scrollIntoView({
      behavior: 'smooth',
    });

    setMobileMenuOpen(false);
  }

  
  // Open checkout only when the customer is logged in
  function handleCheckout() {
    if (cart.length === 0) return;

    if (!currentUser || !localStorage.getItem('savorToken')) {
      setCartOpen(false);
      setAuthMode('login');
      setAuthError('Please log in before placing an order.');
      setAuthOpen(true);
      return;
    }

    setCartOpen(false);
    setCheckoutOpen(true);
  }


  // Update customer checkout fields.
  function updateCustomer(event) {
    const { name, value } = event.target;

    setCustomer((currentCustomer) => ({
      ...currentCustomer,
      [name]: value,
    }));
  }

 
  // Save the order through the backend
  async function placeOrder(event) {
    event.preventDefault();

    if (cart.length === 0) return;

    try {
      const data = await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((item) => ({
            menuItem: item.id,
            quantity: item.quantity,
          })),
          orderType: customer.orderType.toLowerCase(),
          deliveryAddress:
            customer.orderType === 'Delivery' ? customer.address : '',
        }),
      });

      const order = data.order;

      // Format the saved order for the existing confirmation window
      setConfirmedOrder({
        number: `SV-${String(order._id).slice(-6).toUpperCase()}`,
        customer: { ...customer },
        items: order.items.map((item, index) => ({
          id: String(item.menuItem || index),
          name: item.name,
          price: Number(item.price),
          quantity: item.quantity,
        })),
        subtotal: Number(order.subtotal),
        tax: Number(order.tax),
        deliveryFee: Number(order.deliveryFee),
        total: Number(order.total),
      });

      setCart([]);
      setCheckoutOpen(false);
    } catch (error) {
      setNotice(error.message);
    }
  }


  // Update reservation form fields.
  function updateBookingForm(event) {
    const { name, value } = event.target;

    setBookingForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  }

  
  // Save a table reservation or private event through the backend
  async function submitBooking(event) {
    event.preventDefault();

    // Require the customer to be logged in
    if (!currentUser || !localStorage.getItem('savorToken')) {
      setAuthMode('login');
      setAuthError('Please log in before submitting a booking.');
      setAuthOpen(true);
      return;
    }

    try {
      let data;

      // Send the correct information based on the booking type
      if (bookingType === 'table') {
        data = await apiRequest('/reservations', {
          method: 'POST',
          body: JSON.stringify({
            date: bookingForm.date,
            time: bookingForm.time,
            guests: Number(bookingForm.guests),
            reservationType: 'regular',
            specialRequests: bookingForm.requests,
          }),
        });
      } else {
        data = await apiRequest('/events', {
          method: 'POST',
          body: JSON.stringify({
            eventType: bookingForm.eventType,
            date: bookingForm.date,
            time: bookingForm.time,
            guests: Number(bookingForm.guests),
            requirements: bookingForm.requests,
          }),
        });
      }

      // Add the successful booking to the session display
      const newBooking = {
        ...bookingForm,
        id: bookingType === 'table'
          ? data.reservation._id
          : data.event._id,
        type: bookingType,
      };

      setBookings((currentBookings) => [
        ...currentBookings,
        newBooking,
      ]);

      setNotice(
        bookingType === 'table'
          ? 'Your table reservation was submitted successfully!'
          : 'Your private event request was submitted successfully!'
      );

      // Clear the form after a successful submission
      setBookingForm({
        name: currentUser.name,
        email: currentUser.email,
        phone: '',
        date: '',
        time: '18:00',
        guests: '2',
        eventType: 'Birthday',
        requests: '',
      });

    } catch (error) {
      setNotice(error.message);
    }
  }


  // Generate predefined chatbot replies.
  function getChatReply(message) {
    const question = message.toLowerCase();

    if (
      question.includes('hour') ||
      question.includes('open') ||
      question.includes('close')
    ) {
      return 'Our demo hours are 11:00 AM to 10:00 PM daily. Please check with the restaurant for actual opening hours.';
    }

    if (
      question.includes('menu') ||
      question.includes('food') ||
      question.includes('vegetarian') ||
      question.includes('dish')
    ) {
      return 'Our menu includes starters, main courses, desserts, and drinks. Browse the menu and try the category and vegetarian filters.';
    }

    if (
      question.includes('delivery') ||
      question.includes('pickup') ||
      question.includes('order')
    ) {
      return 'Add dishes to your cart and choose Pickup or Delivery at checkout. This is a student demo, so no real order or payment is sent.';
    }

    if (
      question.includes('reserve') ||
      question.includes('table') ||
      question.includes('booking') ||
      question.includes('event') ||
      question.includes('party')
    ) {
      return 'You can request a table reservation or a private event using the booking form on this page.';
    }

    if (
      question.includes('price') ||
      question.includes('cost')
    ) {
      return 'Each dish price is displayed on its menu card. Add items to your cart to see the subtotal and estimated total.';
    }

    if (
      question.includes('hello') ||
      question.includes('hi') ||
      question.includes('hey')
    ) {
      return 'Hello! How can I help you today? Ask me about the menu, hours, delivery, or reservations.';
    }

    return 'I can help with the menu, opening hours, delivery, orders, and reservations. Try asking about one of those topics!';
  }

  // Send a message to the chatbot.
  function sendChatMessage(event) {
    event.preventDefault();

    const message = chatInput.trim();

    if (!message) return;

    const reply = getChatReply(message);

    setChatMessages((currentMessages) => [
      ...currentMessages,
      { from: 'user', text: message },
      { from: 'bot', text: reply },
    ]);

    setChatInput('');
  }

  return (
    <div className="app">
      <div className="announcement">
        <span>✦</span> Good food, good mood. Your table is waiting.
        <span className="announcement-right">
          Made fresh, served with love.
        </span>
      </div>

      <header className="navbar">
        <a className="brand" href="#home" aria-label="Savor home">
          <span className="brand-icon">S.</span>
          <span>
            <strong>savor</strong>
            <small>GOOD FOOD. GREAT MOMENTS.</small>
          </span>
        </a>

        <button
          className="mobile-menu-button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? '✕' : '☰'}
        </button>

        <nav
          className={
            mobileMenuOpen
              ? 'nav-links nav-open'
              : 'nav-links'
          }
        >
          <a
            className="nav-active"
            href="#home"
            onClick={() => setMobileMenuOpen(false)}
          >
            Home
          </a>

          <a
            href="#menu"
            onClick={() => setMobileMenuOpen(false)}
          >
            Our Menu
          </a>

          <a
            href="#about"
            onClick={() => setMobileMenuOpen(false)}
          >
            Our Story
          </a>

          <a
            href="#reservations"
            onClick={() => setMobileMenuOpen(false)}
          >
            Reservations
          </a>

          <a
            href="#contact"
            onClick={() => setMobileMenuOpen(false)}
          >
            Contact
          </a>
        </nav>

        <div className="nav-actions">
 {currentUser ? (
  <>
    <span className="user-greeting">
      Hi, {currentUser.name.split(' ')[0]}
    </span>
{/* Show dashboard access only to administrators */}
{currentUser.role === 'admin' && (
  <button
  className="auth-button"
  onClick={loadAdminDashboard}
  disabled={adminLoading}
>
  {adminLoading ? 'Loading...' : 'Admin Dashboard'}
</button>
)}
    <button
      className="auth-button"
      onClick={loadHistory}
      disabled={historyLoading}
    >
      {historyLoading ? 'Loading...' : 'My History'}
    </button>

    <button className="auth-button" onClick={logout}>
      Logout
    </button>
  </>
) : (

    <button
      className="auth-button"
      onClick={() => {
        setAuthMode('login');
        setAuthError('');
        setAuthOpen(true);
      }}
    >
      Login / Register
    </button>
  )}

  <button
    className="cart-button"
    onClick={() => setCartOpen(true)}
  >
   <span> </span> My Cart
    <span className="cart-count">{cartCount}</span>
  </button>
</div>
      </header>

      <main>
        {/* Homepage hero section */}
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="eyebrow">
              <span className="eyebrow-line" />
              YOUR NEW FAVOURITE SPOT
            </div>

            <h1>
              A little taste
              <br />
              of <span>happiness.</span>
            </h1>

            <p>
              Thoughtfully prepared dishes, fresh ingredients,
              and flavours that bring everyone to the table.
            </p>

            <div className="hero-actions">
              <button
                className="primary-button"
                onClick={goToMenu}
              >
                Explore our menu <span>↗</span>
              </button>

              <a className="text-link" href="#about">
                Get to know us <span>→</span>
              </a>
            </div>

            <div className="hero-social-proof">
              <div className="avatar-stack">
                <span>J</span>
                <span>A</span>
                <span>M</span>
                <span>K</span>
              </div>

              <div>
                <div className="stars">★★★★★</div>
                <small>Loved by food lovers everywhere</small>
              </div>
            </div>
          </div>

          <div className="hero-image-wrap">
            <img
              className="hero-image"
              src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=90"
              alt="Beautifully presented food on a restaurant table"
            />

            <div className="image-note">
              <span className="note-icon">✳</span>
              <div>
                <strong>Made with love</strong>
                <small>Freshness in every bite</small>
              </div>
            </div>

            <div className="hero-image-caption">
              <span>01 / FRESHLY PREPARED</span>
              <span>✳</span>
            </div>
          </div>

          <div className="hero-decoration">
            SAVOUR THE MOMENT
          </div>
        </section>

        {/* Restaurant benefits */}
        <section className="benefits">
          <div className="benefit-item">
            <span className="benefit-icon">✳</span>
            <div>
              <strong>Fresh ingredients</strong>
              <small>Quality in every bite</small>
            </div>
          </div>

          <div className="benefit-item">
            <span className="benefit-icon">♡</span>
            <div>
              <strong>Made with love</strong>
              <small>Prepared just for you</small>
            </div>
          </div>

          <div className="benefit-item">
            <span className="benefit-icon">♧</span>
            <div>
              <strong>Something for everyone</strong>
              <small>Options for every craving</small>
            </div>
          </div>

          <div className="benefit-item">
            <span className="benefit-icon">⌁</span>
            <div>
              <strong>Easy ordering</strong>
              <small>Your favourites, your way</small>
            </div>
          </div>
        </section>

        {/* Menu section */}
        <section className="menu-section" id="menu">
          <div className="section-heading">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-line" />
                GOOD THINGS ARE COOKING
              </div>

              <h2>
                Made to make you <span>happy.</span>
              </h2>

              <p>
                From the first bite to the last, find your new favourite.
              </p>
            </div>

            <span className="menu-mark">S.</span>
          </div>

          <div className="menu-toolbar">
            <div className="category-list">
              {categories.map((category) => (
                <button
                  key={category}
                  className={
                    activeCategory === category
                      ? 'category-button selected'
                      : 'category-button'
                  }
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <label className="search-box">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Find something delicious..."
                value={searchText}
                onChange={(event) =>
                  setSearchText(event.target.value)
                }
              />
            </label>
          </div>

          <label className="vegetarian-filter">
            <input
              type="checkbox"
              checked={vegetarianOnly}
              onChange={(event) =>
                setVegetarianOnly(event.target.checked)
              }
            />
            Show vegetarian options only
          </label>


                    {menuLoading && (
            <p className="menu-message">Loading our delicious menu...</p>
          )}

          {menuError && (
            <p className="menu-message">
              Unable to load the menu: {menuError}
            </p>
          )}

          
          <div className="menu-grid">
            {filteredItems.map((item) => (
              <article className="food-card" key={item.id}>
                <div className="food-image-wrap">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="food-image"
                  />

                  <span className="food-tag">{item.tag}</span>

                  {item.vegetarian && (
                    <span
                      className="veg-indicator"
                      title="Vegetarian"
                    >
                      V
                    </span>
                  )}
                </div>

                <div className="food-card-content">
                  <div className="food-card-topline">
                    <span className="food-category">
                      {item.category}
                    </span>

                    <span className="food-price">
                      ${item.price.toFixed(2)}
                    </span>
                  </div>

                  <h3>{item.name}</h3>
                  <p>{item.description}</p>

                  <button
                    className="add-button"
                    onClick={() => addToCart(item)}
                  >
                    <span>+</span> Add to cart
                  </button>
                </div>
              </article>
            ))}
          </div>

          {!menuLoading && !menuError && filteredItems.length === 0 && (
            <div className="empty-results">
              <span>⌕</span>
              <h3>No dishes found</h3>
              <p>
                Try another search or choose a different category.
              </p>

              <button
                className="primary-button"
                onClick={() => {
                  setSearchText('');
                  setActiveCategory('All');
                  setVegetarianOnly(false);
                }}
              >
                Clear filters
              </button>
            </div>
          )}

          <div className="menu-bottom">
            <p>Good food is always a good idea.</p>
            <span>✳ MADE FRESH AT SAVOR</span>
          </div>
        </section>

        {/* About Savor */}
        <section className="about-section" id="about">
          <div className="about-image">
            <img
              src="https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1000&q=85"
              alt="Warm and welcoming restaurant interior"
            />

            <div className="about-stamp">
              GOOD FOOD
              <br />
              GOOD COMPANY
              <br />
              GOOD TIMES
            </div>
          </div>

          <div className="about-content">
            <div className="eyebrow">
              <span className="eyebrow-line" />
              A PLACE AT OUR TABLE
            </div>

            <h2>
              More than a meal.
              <br />
              It's a <span>feeling.</span>
            </h2>

            <p>
              At Savor, we believe the best moments happen around
              the table. We're here for your quick lunch, your
              family dinner, and all the little celebrations in
              between.
            </p>

            <p>
              Fresh flavours, welcoming vibes, and something
              delicious waiting just for you.
            </p>

            <button
              className="primary-button"
              onClick={goToMenu}
            >
              Find your favourite <span>↗</span>
            </button>
          </div>
        </section>

        {/* Table reservations and private event requests */}
        <section className="reservation-section" id="reservations">
          <div className="reservation-intro">
            <div className="eyebrow">
              <span className="eyebrow-line" />
              SAVE YOUR SEAT
            </div>

            <h2>
              Make room for <span>good moments.</span>
            </h2>

            <p>
              Book a table for your next meal or tell us about
              a special gathering. We'll show a confirmation
              for this demo.
            </p>

            <div className="reservation-note">
              <strong>{bookings.length}</strong>
              <span>
                booking request
                {bookings.length === 1 ? '' : 's'} submitted
                in this session
              </span>
            </div>
          </div>

          <div className="reservation-card">
            <div
              className="booking-tabs"
              role="tablist"
              aria-label="Booking type"
            >
              <button
                type="button"
                className={
                  bookingType === 'table'
                    ? 'booking-tab active'
                    : 'booking-tab'
                }
                onClick={() => setBookingType('table')}
              >
                Table reservation
              </button>

              <button
                type="button"
                className={
                  bookingType === 'event'
                    ? 'booking-tab active'
                    : 'booking-tab'
                }
                onClick={() => setBookingType('event')}
              >
                Private event
              </button>
            </div>

            <form
              className="booking-form"
              onSubmit={submitBooking}
            >
              <div className="booking-form-heading">
                <h3>
                  {bookingType === 'table'
                    ? 'Reserve a table'
                    : 'Plan your event'}
                </h3>

                <p>
                  {bookingType === 'table'
                    ? 'A few details and your request is ready.'
                    : 'Birthdays, family dinners, and special occasions.'}
                </p>
              </div>

              <div className="booking-fields">
                <label>
                  Full name
                  <input
                    name="name"
                    value={bookingForm.name}
                    onChange={updateBookingForm}
                    required
                    placeholder="Your name"
                  />
                </label>

                <label>
                  Email address
                  <input
                    name="email"
                    type="email"
                    value={bookingForm.email}
                    onChange={updateBookingForm}
                    required
                    placeholder="you@example.com"
                  />
                </label>

                <label>
                  Phone number
                  <input
                    name="phone"
                    type="tel"
                    value={bookingForm.phone}
                    onChange={updateBookingForm}
                    required
                    placeholder="Phone number"
                  />
                </label>

                <label>
                  Date
                  <input
                    name="date"
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={bookingForm.date}
                    onChange={updateBookingForm}
                    required
                  />
                </label>

                <label>
                  Preferred time
                  <select
                    name="time"
                    value={bookingForm.time}
                    onChange={updateBookingForm}
                  >
                    <option value="11:00">11:00 AM</option>
                    <option value="12:00">12:00 PM</option>
                    <option value="13:00">1:00 PM</option>
                    <option value="17:00">5:00 PM</option>
                    <option value="18:00">6:00 PM</option>
                    <option value="19:00">7:00 PM</option>
                    <option value="20:00">8:00 PM</option>
                    <option value="21:00">9:00 PM</option>
                  </select>
                </label>

                <label>
                  Number of guests
                  <select
                    name="guests"
                    value={bookingForm.guests}
                    onChange={updateBookingForm}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20].map(
                      (count) => (
                        <option key={count} value={count}>
                          {count} {count === 1 ? 'guest' : 'guests'}
                        </option>
                      )
                    )}
                  </select>
                </label>

                {bookingType === 'event' && (
                  <label>
                    Event type
                    <select
                      name="eventType"
                      value={bookingForm.eventType}
                      onChange={updateBookingForm}
                    >
                      <option>Birthday</option>
                      <option>Family gathering</option>
                      <option>Corporate event</option>
                      <option>Anniversary</option>
                      <option>Other celebration</option>
                    </select>
                  </label>
                )}

                <label className="booking-requests">
                  {bookingType === 'table'
                    ? 'Special requests (optional)'
                    : 'Event details / menu requests (optional)'}

                  <textarea
                    name="requests"
                    value={bookingForm.requests}
                    onChange={updateBookingForm}
                    rows="3"
                    placeholder="Let us know anything we should prepare..."
                  />
                </label>
              </div>

              <button
                className="primary-button booking-submit"
                type="submit"
              >
                {bookingType === 'table'
                  ? 'Request a reservation'
                  : 'Send event request'}
                <span>→</span>
              </button>

              <p className="demo-note">
                Student project demo: requests stay in this page
                and are not sent to a restaurant.
              </p>
            </form>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="footer" id="contact">
        <a className="brand footer-brand" href="#home">
          <span className="brand-icon">S.</span>
          <span>
            <strong>savor</strong>
            <small>GOOD FOOD. GREAT MOMENTS.</small>
          </span>
        </a>

        <p>Made with love, served with a smile.</p>

        <div className="footer-links">
          <a href="#menu">Menu</a>
          <a href="#about">Our story</a>
          <a href="mailto:hello@savor.example">Contact</a>
        </div>

        <small className="copyright">
          © 2026 Savor Restaurant · SODV2201 Student Project
        </small>
      </footer>

      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}

      {/* Shopping cart panel */}
      {cartOpen && (
        <div
          className="cart-overlay"
          onClick={() => setCartOpen(false)}
        >
          <aside
            className="cart-panel"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="cart-header">
              <div>
                <span className="eyebrow">YOUR SELECTION</span>
                <h2>
                  Your cart <span>({cartCount})</span>
                </h2>
              </div>

              <button
                className="close-button"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
              >
                ✕
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="cart-empty">
                <span>♧</span>
                <h3>Your cart is taking a break.</h3>
                <p>Add something delicious to get started.</p>

                <button
                  className="primary-button"
                  onClick={() => setCartOpen(false)}
                >
                  Explore the menu
                </button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <div className="cart-item" key={item.id}>
                      <img src={item.image} alt="" />

                      <div className="cart-item-details">
                        <strong>{item.name}</strong>
                        <span>${item.price.toFixed(2)} each</span>

                        <div className="quantity-controls">
                          <button
                            onClick={() =>
                              changeQuantity(item.id, -1)
                            }
                            aria-label={`Remove one ${item.name}`}
                          >
                            −
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            onClick={() =>
                              changeQuantity(item.id, 1)
                            }
                            aria-label={`Add one ${item.name}`}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <strong className="cart-item-total">
                        ${(item.price * item.quantity).toFixed(2)}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="cart-summary">
                  <div>
                    <span>Subtotal</span>
                    <strong>${cartTotal.toFixed(2)}</strong>
                  </div>

                  <small>
                    Taxes and delivery will be calculated at checkout.
                  </small>

                  <button
                    className="primary-button checkout-button"
                    onClick={handleCheckout}
                  >
                    Continue to checkout <span>→</span>
                  </button>

                  <p className="demo-note">
                    Student demo: no real payment is collected.
                  </p>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      {/* Checkout form */}
      {checkoutOpen && (
        <div
          className="cart-overlay checkout-overlay"
          onClick={() => setCheckoutOpen(false)}
        >
          <section
            className="checkout-panel"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkout-title"
          >
            <div className="cart-header">
              <div>
                <span className="eyebrow">ONE LAST STEP</span>
                <h2 id="checkout-title">Checkout</h2>
              </div>

              <button
                className="close-button"
                onClick={() => setCheckoutOpen(false)}
                aria-label="Close checkout"
              >
                ✕
              </button>
            </div>

            <form
              className="checkout-form"
              onSubmit={placeOrder}
            >
              <label>
                Full name
                <input
                  name="name"
                  value={customer.name}
                  onChange={updateCustomer}
                  required
                />
              </label>

              <label>
                Email address
                <input
                  name="email"
                  type="email"
                  value={customer.email}
                  onChange={updateCustomer}
                  required
                />
              </label>

              <label>
                Phone number
                <input
                  name="phone"
                  type="tel"
                  value={customer.phone}
                  onChange={updateCustomer}
                  required
                />
              </label>

              <label>
                Order type
                <select
                  name="orderType"
                  value={customer.orderType}
                  onChange={updateCustomer}
                >
                  <option value="Pickup">Pickup</option>
                  <option value="Delivery">Delivery</option>
                </select>
              </label>

              {customer.orderType === 'Delivery' && (
                <label>
                  Delivery address
                  <textarea
                    name="address"
                    value={customer.address}
                    onChange={updateCustomer}
                    required
                    rows="3"
                  />
                </label>
              )}

              <div className="checkout-total">
                <div>
                  <span>Subtotal</span>
                  <strong>${cartTotal.toFixed(2)}</strong>
                </div>

                <div>
                  <span>Estimated tax (5%)</span>
                  <strong>${(cartTotal * 0.05).toFixed(2)}</strong>
                </div>

                <div>
                  <span>Delivery fee</span>
                  <strong>
                    {(customer.orderType === 'Delivery'
                      ? 4.99
                      : 0
                    ).toLocaleString('en-CA', {
                      style: 'currency',
                      currency: 'CAD',
                    })}
                  </strong>
                </div>

                <div className="checkout-grand-total">
                  <span>Total</span>
                  <strong>
                    {(
                      cartTotal +
                      cartTotal * 0.05 +
                      (customer.orderType === 'Delivery' ? 4.99 : 0)
                    ).toLocaleString('en-CA', {
                      style: 'currency',
                      currency: 'CAD',
                    })}
                  </strong>
                </div>
              </div>

              <button
                className="primary-button checkout-button"
                type="submit"
              >
                Place order <span>→</span>
              </button>

              <p className="demo-note">
                Student demo only. No payment details are collected.
              </p>
            </form>
          </section>
        </div>
      )}

      {/* Order confirmation */}
      {confirmedOrder && (
        <div
          className="cart-overlay"
          onClick={() => setConfirmedOrder(null)}
        >
          <section
            className="checkout-panel order-confirmation"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-confirmation-title"
          >
            <div className="success-mark">✓</div>
            <span className="eyebrow">ORDER RECEIVED</span>

            <h2 id="order-confirmation-title">
              Thank you, {confirmedOrder.customer.name}!
            </h2>

            <p>Your order has been saved successfully.</p>

            <div className="order-number">
              <span>Order number</span>
              <strong>{confirmedOrder.number}</strong>
            </div>

            <div className="confirmed-order-items">
              {confirmedOrder.items.map((item) => (
                <div key={item.id}>
                  <span>
                    {item.quantity} × {item.name}
                  </span>
                  <strong>
                    ${(item.price * item.quantity).toFixed(2)}
                  </strong>
                </div>
              ))}
            </div>

            <div className="checkout-total">
              <div>
                <span>Subtotal</span>
                <strong>${confirmedOrder.subtotal.toFixed(2)}</strong>
              </div>

              <div>
                <span>Estimated tax</span>
                <strong>${confirmedOrder.tax.toFixed(2)}</strong>
              </div>

              <div>
                <span>Delivery fee</span>
                <strong>${confirmedOrder.deliveryFee.toFixed(2)}</strong>
              </div>

              <div className="checkout-grand-total">
                <span>Total</span>
                <strong>${confirmedOrder.total.toFixed(2)}</strong>
              </div>
            </div>

            <p className="demo-note">
  Your order is saved in the Savor database. Payment is simulated for this student project.
</p>
            <button
              className="primary-button checkout-button"
              onClick={() => setConfirmedOrder(null)}
            >
              Back to Savor <span>→</span>
            </button>
          </section>
        </div>
      )}


{/* Admin dashboard window */}
{adminOpen && currentUser?.role === 'admin' && (
  <div
    className="cart-overlay auth-overlay"
    onClick={() => setAdminOpen(false)}
  >
    <section
      className="auth-panel admin-dashboard-panel"
      onClick={(event) => event.stopPropagation()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-title"
    >
      <div className="cart-header">
        <div>
          <span className="eyebrow">SAVOR MANAGEMENT</span>
          <h2 id="admin-title">Admin Dashboard.</h2>
        </div>

        <button
          className="close-button"
          onClick={() => setAdminOpen(false)}
          aria-label="Close dashboard"
        >
          ×
        </button>
      </div>

      {adminLoading ? (
        <p>Loading dashboard...</p>
      ) : adminError ? (
        <p className="auth-error">{adminError}</p>
      ) : (
        <>
          {/* Dashboard navigation */}
          <div className="admin-tabs">
            {['overview', 'orders', 'reservations', 'events', 'menu'].map((tab) => (
              
              <button
                key={tab}
                className={adminTab === tab ? 'admin-tab active' : 'admin-tab'}
                onClick={() => setAdminTab(tab)}
              >
                {tab === 'events'
  ? 'Private Events'
  : tab === 'menu'
    ? 'Menu Management'
    : tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Overview */}
          {adminTab === 'overview' && (
            <div className="admin-overview">
              <h3>Restaurant Overview</h3>

              <div className="admin-stats">
                <div className="admin-stat">
                  <span>Total Orders</span>
                  <strong>{adminOrders.length}</strong>
                </div>

                <div className="admin-stat">
                  <span>Reservations</span>
                  <strong>{adminReservations.length}</strong>
                </div>

                <div className="admin-stat">
                  <span>Private Events</span>
                  <strong>{adminEvents.length}</strong>
                </div>

                <div className="admin-stat">
                  <span>Menu Items</span>
                  <strong>{adminMenuItems.length}</strong>
                </div>
              </div>

              <h3>Recent Orders</h3>

              {adminOrders.length === 0 ? (
                <p>No orders have been placed yet.</p>
              ) : (
                adminOrders.slice(0, 5).map((order) => (
                  <div className="history-item" key={order._id}>
                    <strong>
                      Order #{order._id.slice(-6).toUpperCase()}
                    </strong>
                    <p>
                      {order.user?.name || 'Customer'} · $
                      {Number(order.total).toFixed(2)}
                    </p>
                    <span className="history-status">{order.status}</span>
                  </div>
                ))
              )}
            </div>
          )}

          {/* All customer orders */}
          {adminTab === 'orders' && (
            <div className="admin-section">
              <h3>All Orders ({adminOrders.length})</h3>

              {adminOrders.length === 0 ? (
                <p>No orders found.</p>
              ) : (
                adminOrders.map((order) => (
                  <div className="history-item" key={order._id}>
                    <strong>
                      Order #{order._id.slice(-6).toUpperCase()}
                    </strong>
                    <p>Customer: {order.user?.name || 'Customer'}</p>
                    <p>
                      {order.items.map((item) =>
                        `${item.name} × ${item.quantity}`
                      ).join(', ')}
                    </p>
                    <p>Type: {order.orderType}</p>
                    <p>Total: ${Number(order.total).toFixed(2)}</p>
                    <span className="history-status">{order.status}</span>
                    {/* Admin can change the order status */}
<select
  className="admin-status-select"
  value={order.status}
  onChange={(event) =>
    updateAdminOrderStatus(order._id, event.target.value)
  }
>
  <option value="pending">Pending</option>
  <option value="preparing">Preparing</option>
  <option value="ready">Ready</option>
  <option value="delivered">Delivered</option>
  <option value="cancelled">Cancelled</option>
</select>
                  </div>
                ))
              )}
            </div>
          )}

          {/* All table reservations */}
          {adminTab === 'reservations' && (
            <div className="admin-section">
              <h3>Table Reservations ({adminReservations.length})</h3>

              {adminReservations.length === 0 ? (
                <p>No reservations found.</p>
              ) : (
                adminReservations.map((reservation) => (
                  <div className="history-item" key={reservation._id}>
                    <strong>Table Reservation</strong>
                    <p>Customer: {reservation.user?.name || 'Customer'}</p>
                    <p>
                      {new Date(reservation.date).toLocaleDateString()}
                      {' · '}
                      {reservation.time}
                    </p>
                    <p>Guests: {reservation.guests}</p>
                    <span className="history-status">
                      {reservation.status}
                    </span>
                    <select
  className="admin-status-select"
  value={reservation.status}
  onChange={(event) =>
    updateReservationStatus(
      reservation._id,
      event.target.value
    )
  }
>
  <option value="pending">Pending</option>
  <option value="approved">Approved</option>
  <option value="cancelled">Cancelled</option>
</select>
                  </div>
                ))
              )}
            </div>
          )}

        
          {/* All private event requests */}
          {adminTab === 'events' && (
            <div className="admin-section">
              <h3>Private Events ({adminEvents.length})</h3>

              {adminEvents.length === 0 ? (
                <p>No event requests found.</p>
              ) : (
                adminEvents.map((event) => (
                  <div className="history-item" key={event._id}>
                    <strong>{event.eventType}</strong>
                    <p>Customer: {event.user?.name || 'Customer'}</p>
                    <p>
                      {new Date(event.date).toLocaleDateString()}
                      {' · '}
                      {event.time}
                    </p>
                    <p>Guests: {event.guests}</p>
                    <span className="history-status">{event.status}</span>

                    <select
                      className="admin-status-select"
                      value={event.status}
                      onChange={(e) =>
                        updateEventStatus(event._id, e.target.value)
                      }
                    >
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Admin menu management */}
          {adminTab === 'menu' && (
            <div className="admin-section">
              <h3>Menu Management ({adminMenuItems.length})</h3>

              {/* Add or edit dish form */}
              <form className="menu-admin-form" onSubmit={saveMenuItem}>
                <h4>{editingMenuId ? 'Edit Dish' : 'Add New Dish'}</h4>

                <input
                  name="name"
                  placeholder="Dish name"
                  value={menuForm.name}
                  onChange={handleMenuFormChange}
                  required
                />

                <select
                  name="category"
                  value={menuForm.category}
                  onChange={handleMenuFormChange}
                  required
                >
                  <option value="Main Course">Main Course</option>
                  <option value="Starter">Starter</option>
                  <option value="Appetizer">Appetizer</option>
                  <option value="Dessert">Dessert</option>
                  <option value="Beverage">Beverage</option>
                  <option value="Drinks">Drinks</option>
                </select>

                <textarea
                  name="description"
                  placeholder="Dish description"
                  value={menuForm.description}
                  onChange={handleMenuFormChange}
                  required
                />

                <input
                  name="ingredients"
                  placeholder="Ingredients (separate with commas)"
                  value={menuForm.ingredients}
                  onChange={handleMenuFormChange}
                />

                <input
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Price"
                  value={menuForm.price}
                  onChange={handleMenuFormChange}
                  required
                />

                <input
                  name="image"
                  placeholder="Image URL (optional)"
                  value={menuForm.image || ''}
                  onChange={handleMenuFormChange}
                />

                <label>
                  <input
                    type="checkbox"
                    name="isVegetarian"
                    checked={menuForm.isVegetarian}
                    onChange={handleMenuFormChange}
                  />
                  Vegetarian
                </label>

                <label>
                  <input
                    type="checkbox"
                    name="isVegan"
                    checked={menuForm.isVegan}
                    onChange={handleMenuFormChange}
                  />
                  Vegan
                </label>

                <label>
                  <input
                    type="checkbox"
                    name="isAvailable"
                    checked={menuForm.isAvailable}
                    onChange={handleMenuFormChange}
                  />
                  Available
                </label>

                <div className="menu-form-actions">
                  <button type="submit" disabled={menuSaving}>
                    {menuSaving
                      ? 'Saving...'
                      : editingMenuId
                        ? 'Save Changes'
                        : 'Add Dish'}
                  </button>

                  {editingMenuId && (
                    <button type="button" onClick={resetMenuForm}>
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>

              {/* Display existing dishes */}
              <h4>Existing Dishes</h4>

              {adminMenuItems.length === 0 ? (
                <p>No menu items found.</p>
              ) : (
                adminMenuItems.map((item) => (
                  <div className="history-item" key={item._id}>
                    <strong>{item.name}</strong>
                    <p>Category: {item.category}</p>
                    <p>Price: ${Number(item.price).toFixed(2)}</p>
                    <p>
                      {item.isVegetarian ? 'Vegetarian' : 'Non-vegetarian'}
                      {' · '}
                      {item.isVegan ? 'Vegan' : 'Not vegan'}
                    </p>
                    <p>
                      Availability: {item.isAvailable ? 'Available' : 'Unavailable'}
                    </p>

                    <div className="menu-form-actions">
                      <button
                        type="button"
                        onClick={() => editMenuItem(item)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteMenuItem(item._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          
        </>
      )}
    </section>

         

  </div>
)}


      {/* Customer order and booking history */}
{historyOpen && (
  <div
    className="cart-overlay auth-overlay"
    onClick={() => setHistoryOpen(false)}
  >
    <section
      className="auth-panel history-panel"
      onClick={(event) => event.stopPropagation()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-title"
    >
      <div className="cart-header">
        <div>
          <span className="eyebrow">YOUR SAVOR ACCOUNT</span>
          <h2 id="history-title">My History.</h2>
        </div>

        <button
          className="close-button"
          onClick={() => setHistoryOpen(false)}
          aria-label="Close"
        >
          ×
        </button>
      </div>

      {historyLoading ? (
        <p>Loading your history...</p>
      ) : historyError ? (
        <p className="auth-error">{historyError}</p>
      ) : (
        <>
          {/* Previous orders */}
          <div className="history-section">
            <h3>My Orders ({orderHistory.length})</h3>

            {orderHistory.length === 0 ? (
              <p>No orders yet.</p>
            ) : (
              orderHistory.map((order) => (
                <div className="history-item" key={order._id}>
                  <strong>
                    Order #{order._id.slice(-6).toUpperCase()}
                  </strong>
                  <p>
                    {new Date(order.createdAt).toLocaleDateString()}
                    {' · '}
                    {order.orderType}
                  </p>
                  <p>
                    {order.items.map((item) =>
                      `${item.name} × ${item.quantity}`
                    ).join(', ')}
                  </p>
                  <p>Total: ${Number(order.total).toFixed(2)}</p>
                  <span className="history-status">
                    {order.status}
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Table reservations */}
          <div className="history-section">
            <h3>Table Reservations ({reservationHistory.length})</h3>

            {reservationHistory.length === 0 ? (
              <p>No table reservations yet.</p>
            ) : (
              reservationHistory.map((reservation) => (
                <div className="history-item" key={reservation._id}>
                  <strong>Table Reservation</strong>
                  <p>
                    {new Date(reservation.date).toLocaleDateString()}
                    {' · '}
                    {reservation.time}
                  </p>
                  <p>Guests: {reservation.guests}</p>
                  <span className="history-status">
                    {reservation.status}
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Private events */}
          <div className="history-section">
            <h3>Private Events ({eventHistory.length})</h3>

            {eventHistory.length === 0 ? (
              <p>No private events yet.</p>
            ) : (
              eventHistory.map((event) => (
                <div className="history-item" key={event._id}>
                  <strong>{event.eventType}</strong>
                  <p>
                    {new Date(event.date).toLocaleDateString()}
                    {' · '}
                    {event.time}
                  </p>
                  <p>Guests: {event.guests}</p>
                  <span className="history-status">
                    {event.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </section>
  </div>
)}

      {/* Login and registration window */}
      {authOpen && (
        <div
          className="cart-overlay auth-overlay"
          onClick={() => setAuthOpen(false)}
        >
          <section
            className="auth-panel"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-title"
          >
            <div className="cart-header">
              <div>
                <span className="eyebrow">WELCOME TO SAVOR</span>
                <h2 id="auth-title">
                  {authMode === 'login' ? 'Welcome back.' : 'Join our table.'}
                </h2>
              </div>

              <button
                className="close-button"
                type="button"
                onClick={() => setAuthOpen(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <p className="auth-description">
              {authMode === 'login'
                ? 'Log in to continue ordering your favourites.'
                : 'Create an account to order and manage your bookings.'}
            </p>

            <form className="auth-form" onSubmit={submitAuth}>
              {authMode === 'register' && (
                <label>
                  Full name
                  <input
                    name="name"
                    value={authForm.name}
                    onChange={updateAuthForm}
                    placeholder="Your full name"
                    required
                  />
                </label>
              )}

              <label>
                Email address
                <input
                  name="email"
                  type="email"
                  value={authForm.email}
                  onChange={updateAuthForm}
                  placeholder="you@example.com"
                  required
                />
              </label>

              <label>
                Password
                <input
                  name="password"
                  type="password"
                  value={authForm.password}
                  onChange={updateAuthForm}
                  placeholder="At least 6 characters"
                  minLength={6}
                  required
                />
              </label>

              {authError && (
                <p className="auth-error">{authError}</p>
              )}

              <button
                className="primary-button auth-submit"
                type="submit"
                disabled={authLoading}
              >
                {authLoading
                  ? 'Please wait...'
                  : authMode === 'login'
                    ? 'Login'
                    : 'Create account'}
              </button>
            </form>

            <p className="auth-switch">
              {authMode === 'login'
                ? "Don't have an account?"
                : 'Already have an account?'}

              <button
                type="button"
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login');
                  setAuthError('');
                }}
              >
                {authMode === 'login' ? 'Register' : 'Login'}
              </button>
            </p>
          </section>
        </div>
      )}

      {/* Floating chatbot */}
      {chatOpen && (
        <section
          className="chat-panel"
          aria-label="Savor help chat"
        >
          <div className="chat-header">
            <div>
              <strong>Savor Assistant</strong>
              <span>Here to help</span>
            </div>

            <button
              type="button"
              onClick={() => setChatOpen(false)}
              aria-label="Close chat"
            >
              ✕
            </button>
          </div>

          <div className="chat-messages" aria-live="polite">
            {chatMessages.map((message, index) => (
              <div
                key={`${index}-${message.from}`}
                className={`chat-message ${
                  message.from === 'user'
                    ? 'chat-user'
                    : 'chat-bot'
                }`}
              >
                {message.text}
              </div>
            ))}
          </div>

          <form
            className="chat-form"
            onSubmit={sendChatMessage}
          >
            <input
              value={chatInput}
              onChange={(event) =>
                setChatInput(event.target.value)
              }
              placeholder="Ask us something..."
              aria-label="Type your message"
            />

            <button type="submit" aria-label="Send message">
              ➤
            </button>
          </form>
        </section>
      )}

      <button
        className="chat-launcher"
        type="button"
        onClick={() => setChatOpen((open) => !open)}
        aria-label={
          chatOpen ? 'Close help chat' : 'Open help chat'
        }
      >
        {chatOpen ? '✕' : '✦'}
        {!chatOpen && <span>Need help?</span>}
      </button>
    </div>
  );
}

export default App;