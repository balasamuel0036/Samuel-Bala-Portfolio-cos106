// ============================================================
// PAGE TRANSITIONS
// The page fades out smoothly just before navigating to another
// page on this site, so moving between pages feels like one
// continuous experience instead of an abrupt jump cut. The page
// stays visible by default (no fade-in-on-load trick) so nothing
// ever appears blank if JavaScript is slow or blocked.
// ============================================================
document.querySelectorAll('a[href$=".html"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const isSameTab = link.target !== '_blank';
    if (isSameTab) {
      event.preventDefault();
      document.body.classList.add('page-leaving');
      const destination = link.getAttribute('href');
      setTimeout(() => {
        window.location.href = destination;
      }, 280);
    }
  });
});


// ============================================================
// NAVBAR SCROLL BEHAVIOUR
// The nav starts transparent so the hero section shows through.
// Once the user scrolls past 60px, the "scrolled" class is added,
// which triggers the background colour and shadow transition
// defined in style.css. This is DOM manipulation plus event
// handling, both required by the assignment brief.
// ============================================================
const navbar = document.getElementById('navbar');

function handleNavbarScroll() {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}

// The scroll event fires continuously while scrolling, so this
// function runs many times per second. It only toggles a class,
// which is cheap for the browser to handle.
window.addEventListener('scroll', handleNavbarScroll);

// Run once on page load in case the page is refreshed while
// already scrolled down, so the nav starts in the right state.
handleNavbarScroll();


// ============================================================
// MOBILE MENU TOGGLE
// On small screens the nav links are hidden off screen by CSS.
// Clicking the hamburger button adds the "open" class to slide
// the menu into view, and turns the three bars into an X shape
// using the .nav-toggle.open styles in style.css.
// ============================================================
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  navToggle.classList.toggle('open');

  // aria-expanded tells screen readers whether the menu is
  // currently open, keeping the button's accessible state in
  // sync with what is visible on screen.
  navToggle.setAttribute('aria-expanded', isOpen);
});

// Close the mobile menu automatically when a link is tapped, so
// the user is not left staring at an open menu after navigating.
const allNavLinks = navLinks.querySelectorAll('a');
allNavLinks.forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', false);
  });
});


// ============================================================
// INTERSECTION OBSERVER: SCROLL REVEAL
// Watches every element with the "reveal" class. When an element
// becomes at least 15% visible in the viewport, this adds the
// "revealed" class, which triggers the CSS fade-up transition
// defined in style.css. unobserve() stops watching that element
// once it has revealed, since it never needs to hide again.
// ============================================================
const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      observer.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.15
});

revealElements.forEach((element) => {
  revealObserver.observe(element);
});


// ============================================================
// ACADEMIC PLANNER
// This whole block only runs its setup if taskForm exists on the
// current page, since main.js is shared by every page on the
// site and the planner elements only exist on planner.html.
// ============================================================
const taskForm = document.getElementById('taskForm');

if (taskForm) {
  const taskInput = document.getElementById('taskInput');
  const taskList = document.getElementById('taskList');
  const emptyState = document.getElementById('emptyState');
  const taskCount = document.getElementById('taskCount');
  const clearCompletedBtn = document.getElementById('clearCompleted');
  const filterButtons = document.querySelectorAll('.filter-btn');

  // ARRAY OF OBJECTS: Each task is an object with an id, text, and
  // completed flag. Storing tasks as an array (rather than as
  // separate variables) is what makes it possible to add, remove,
  // and loop through any number of tasks with the same code.
  let tasks = [];
  let currentFilter = 'all';

  // LOAD FROM STORAGE: localStorage keeps data in the browser
  // between visits. JSON.parse turns the saved text back into a
  // real JavaScript array. If nothing has been saved yet, or the
  // saved value cannot be parsed, tasks simply starts empty.
  function loadTasks() {
    try {
      const saved = localStorage.getItem('cos106-planner-tasks');
      tasks = saved ? JSON.parse(saved) : [];
    } catch (error) {
      tasks = [];
    }
  }

  // SAVE TO STORAGE: JSON.stringify turns the array of task objects
  // into plain text, since localStorage can only store strings.
  function saveTasks() {
    localStorage.setItem('cos106-planner-tasks', JSON.stringify(tasks));
  }

  // FUNCTION: ADD TASK. Creates a new task object with a unique id
  // based on the current timestamp, and adds it to the front of the
  // tasks array so the newest task always appears first.
  function addTask(text) {
    const newTask = {
      id: Date.now(),
      text: text,
      completed: false
    };
    tasks.unshift(newTask);
    saveTasks();
    renderTasks();
  }

  // FUNCTION: TOGGLE COMPLETE. Finds the task with the matching id
  // and flips its completed value from true to false or false to
  // true, using the array find method rather than a manual loop.
  function toggleTask(id) {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      task.completed = !task.completed;
      saveTasks();
      renderTasks();
    }
  }

  // FUNCTION: DELETE TASK. filter() builds a brand new array that
  // keeps every task except the one whose id matches, which is the
  // standard way to remove an item from an array in JavaScript.
  function deleteTask(id) {
    tasks = tasks.filter((t) => t.id !== id);
    saveTasks();
    renderTasks();
  }

  // FUNCTION: RENDER TASKS. This is the core DOM manipulation
  // function. It clears the current list, filters the tasks array
  // based on the active filter button, then builds a fresh list
  // item for each task that should currently be visible.
  function renderTasks() {
    taskList.innerHTML = '';

    let visibleTasks = tasks;
    if (currentFilter === 'active') {
      visibleTasks = tasks.filter((t) => !t.completed);
    } else if (currentFilter === 'completed') {
      visibleTasks = tasks.filter((t) => t.completed);
    }

    visibleTasks.forEach((task) => {
      const li = document.createElement('li');
      li.className = 'task-item';

      const checkbox = document.createElement('button');
      checkbox.className = 'task-checkbox' + (task.completed ? ' checked' : '');
      checkbox.type = 'button';
      checkbox.setAttribute('aria-label', task.completed ? 'Mark task as not completed' : 'Mark task as completed');
      checkbox.addEventListener('click', () => toggleTask(task.id));

      const span = document.createElement('span');
      span.className = 'task-text' + (task.completed ? ' completed' : '');
      span.textContent = task.text;

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'task-delete';
      deleteBtn.type = 'button';
      deleteBtn.innerHTML = '&times;';
      deleteBtn.setAttribute('aria-label', 'Delete task: ' + task.text);
      deleteBtn.addEventListener('click', () => deleteTask(task.id));

      li.appendChild(checkbox);
      li.appendChild(span);
      li.appendChild(deleteBtn);
      taskList.appendChild(li);
    });

    // Show the empty state message only when there is genuinely
    // nothing to show for the current filter, not just when the
    // whole tasks array is empty.
    emptyState.classList.toggle('visible', visibleTasks.length === 0);

    const activeCount = tasks.filter((t) => !t.completed).length;
    taskCount.textContent = activeCount + (activeCount === 1 ? ' task' : ' tasks') + ' remaining';
  }

  // EVENT HANDLING: form submit. preventDefault() stops the page
  // from reloading, which is the browser's default behaviour when
  // any form is submitted.
  taskForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = taskInput.value.trim();
    if (value === '') {
      return;
    }
    addTask(value);
    taskInput.value = '';
    taskInput.focus();
  });

  // EVENT HANDLING: filter buttons. Loops through every filter
  // button, removes "active" from all of them, then adds it back
  // only to the one that was clicked, before re-rendering the list.
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('active'));
      button.classList.add('active');
      currentFilter = button.dataset.filter;
      renderTasks();
    });
  });

  clearCompletedBtn.addEventListener('click', () => {
    tasks = tasks.filter((t) => !t.completed);
    saveTasks();
    renderTasks();
  });

  loadTasks();
  renderTasks();
}


// ============================================================
// CONTACT FORM VALIDATION
// Runs only on contact.html, where contactForm actually exists.
// Validates on submit that no field is empty, the email matches a
// standard email pattern, and the phone number contains digits only.
// ============================================================
const contactForm = document.getElementById('contactForm');

if (contactForm) {
  const nameInput = document.getElementById('nameInput');
  const emailInput = document.getElementById('emailInput');
  const phoneInput = document.getElementById('phoneInput');
  const messageInput = document.getElementById('messageInput');
  const formStatus = document.getElementById('formStatus');

  // REGULAR EXPRESSIONS: emailPattern checks for the general shape
  // of an email address, something@something.something. phonePattern
  // checks that the value contains only digits, with nothing else,
  // using ^ and $ to anchor the check to the whole string.
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phonePattern = /^\d+$/;

  // FUNCTION: shows or clears an error message for one field, and
  // toggles the "invalid" class that turns the input's border red.
  function setFieldError(input, errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (message) {
      input.classList.add('invalid');
      errorEl.textContent = message;
    } else {
      input.classList.remove('invalid');
      errorEl.textContent = '';
    }
  }

  // FUNCTION: validates every field and returns true only if all
  // four checks pass. Each field is checked independently so the
  // user sees every problem at once, not just the first one found.
  function validateForm() {
    let isValid = true;

    if (nameInput.value.trim() === '') {
      setFieldError(nameInput, 'nameError', 'Please enter your full name.');
      isValid = false;
    } else {
      setFieldError(nameInput, 'nameError', '');
    }

    if (emailInput.value.trim() === '') {
      setFieldError(emailInput, 'emailError', 'Please enter your email address.');
      isValid = false;
    } else if (!emailPattern.test(emailInput.value.trim())) {
      setFieldError(emailInput, 'emailError', 'Please enter a valid email address.');
      isValid = false;
    } else {
      setFieldError(emailInput, 'emailError', '');
    }

    if (phoneInput.value.trim() === '') {
      setFieldError(phoneInput, 'phoneError', 'Please enter your phone number.');
      isValid = false;
    } else if (!phonePattern.test(phoneInput.value.trim())) {
      setFieldError(phoneInput, 'phoneError', 'Phone number must contain digits only.');
      isValid = false;
    } else {
      setFieldError(phoneInput, 'phoneError', '');
    }

    if (messageInput.value.trim() === '') {
      setFieldError(messageInput, 'messageError', 'Please enter a message.');
      isValid = false;
    } else {
      setFieldError(messageInput, 'messageError', '');
    }

    return isValid;
  }

  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();

    if (validateForm()) {
      formStatus.textContent = 'Thank you, ' + nameInput.value.trim() + '. Your message has been received.';
      formStatus.className = 'form-status success';
      contactForm.reset();
    } else {
      formStatus.textContent = 'Please fix the highlighted fields and try again.';
      formStatus.className = 'form-status';
    }
  });
}
