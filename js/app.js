// Own JavaScript features (Bootstrap's built-in modal, collapse and scrollspy are not counted here):
// 1. light / dark mode, 2. project filter, 3. grade chart, 4. KPI counters,
// 5. copy email, 6. contact form, 7. project details modal.

document.addEventListener('DOMContentLoaded', function () {

  // Bootstrap tooltips must be switched on by JS
  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(function (el) {
    new bootstrap.Tooltip(el);
  });


  // 1. Light / dark mode
  // The <head> script already set the starting theme.
  // Here we only handle the button click.
  const themeToggle = document.getElementById('themeToggle');

  function updateThemeButton(theme) {
    const icon = themeToggle.querySelector('i');
    if (theme === 'dark') {
      icon.className = 'bi bi-sun';
      themeToggle.setAttribute('aria-label', 'Switch to light mode');
    } else {
      icon.className = 'bi bi-moon-stars';
      themeToggle.setAttribute('aria-label', 'Switch to dark mode');
    }
  }

  updateThemeButton(document.documentElement.getAttribute('data-bs-theme'));

  themeToggle.addEventListener('click', function () {
    const current = document.documentElement.getAttribute('data-bs-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-bs-theme', next);
    localStorage.setItem('theme', next); // remember the choice
    updateThemeButton(next);
  });


  // 2. Project filter (Lab 2 pattern)
  // Each card has data-year. We hide the others with d-none
  // and write the new count into an aria-live element.
  const filterButtons = document.querySelectorAll('[data-filter]');
  const projects = document.querySelectorAll('.project');
  const projectCount = document.getElementById('projectCount');

  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      const filter = button.dataset.filter;
      let visible = 0;

      // show / hide every card
      projects.forEach(function (project) {
        const match = filter === 'all' || project.dataset.year === filter;
        project.classList.toggle('d-none', !match);
        if (match) visible++;
      });

      // mark the pressed button as active
      filterButtons.forEach(function (b) {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      button.classList.add('active');
      button.setAttribute('aria-pressed', 'true');

      // feedback: how many projects are shown
      const label = filter === 'all' ? '' : ' from Year ' + filter;
      projectCount.textContent = 'Showing ' + visible + ' project' + (visible === 1 ? '' : 's') + label;
    });
  });


  // 3. Grade chart
  // The bars are created from this array, so the chart is
  // redrawn every time a year tab is clicked.
  const grades = [
    { semester: 'Semester 1', year: '1', gpa: 3.56 },
    { semester: 'Semester 2', year: '1', gpa: 3.90 },
    { semester: 'Semester 3', year: '2', gpa: 4.67 },
    { semester: 'Semester 4', year: '2', gpa: 4.20 },
    { semester: 'Semester 5', year: '3', gpa: 3.50 },
    { semester: 'Semester 6', year: '3', gpa: 4.90 }
  ];

  const gradeChart = document.getElementById('gradeChart');
  const gradeTabs = document.querySelectorAll('#gradeTabs .nav-link');

  function drawGrades(year) {
    // keep only the semesters of the chosen year
    const selected = grades.filter(function (g) {
      return year === 'all' || g.year === year;
    });

    // find the best average, so we can highlight it
    let best = 0;
    selected.forEach(function (g) {
      if (g.gpa > best) best = g.gpa;
    });

    // build the HTML of the bars
    let html = '';
    selected.forEach(function (g) {
      const percent = (g.gpa / 5) * 100; // 5 is the best Hungarian grade
      const isBest = g.gpa === best;
      html +=
        '<div class="grade-row' + (isBest ? ' best' : '') + '">' +
          '<span>' + g.semester + '</span>' +
          '<div class="progress" role="progressbar" aria-label="' + g.semester + ' average"' +
               ' aria-valuenow="' + g.gpa + '" aria-valuemin="0" aria-valuemax="5">' +
            '<div class="progress-bar" style="width: ' + percent + '%"></div>' +
          '</div>' +
          '<span class="grade-value">' + g.gpa.toFixed(2) + (isBest ? ' ★' : '') + '</span>' +
        '</div>';
    });

    gradeChart.innerHTML = html;
  }

  gradeTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      gradeTabs.forEach(function (t) {
        t.classList.remove('active');
        t.setAttribute('aria-pressed', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-pressed', 'true');
      drawGrades(tab.dataset.year);
    });
  });

  drawGrades('all'); // first drawing when the page loads


  // 4. KPI counters
  // IntersectionObserver tells us when a number becomes
  // visible, then we count from 0 up to data-count.
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const kpiNumbers = document.querySelectorAll('.kpi-number');

  function countUp(el) {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0');
    const steps = 40;
    let step = 0;

    const timer = setInterval(function () {
      step++;
      el.textContent = (target * step / steps).toFixed(decimals);
      if (step === steps) clearInterval(timer);
    }, 25);
  }

  // users who asked for less motion just see the final numbers
  if (!reduceMotion) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          countUp(entry.target);
          observer.unobserve(entry.target); // only once
        }
      });
    }, { threshold: 0.6 });

    kpiNumbers.forEach(function (el) {
      observer.observe(el);
    });
  }


  // 5. Copy email + toast
  // Clipboard API copies the address, a Bootstrap toast
  // confirms it (visibility of system status).
  const copyToast = bootstrap.Toast.getOrCreateInstance(document.getElementById('copyToast'));
  const copyToastText = document.getElementById('copyToastText');

  document.querySelectorAll('.copy-email').forEach(function (button) {
    button.addEventListener('click', function () {
      navigator.clipboard.writeText(button.dataset.email)
        .then(function () {
          copyToastText.textContent = 'Email address copied: ' + button.dataset.email;
          copyToast.show();
        })
        .catch(function () {
          copyToastText.textContent = 'Could not copy. Please copy it by hand: ' + button.dataset.email;
          copyToast.show();
        });
    });
  });


  // 6. Contact form (Lab 3 pattern)
  // Bootstrap styles the errors, our JS decides when to show
  // them and writes a personal thank-you message.
  // No email is really sent.
  const form = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  form.addEventListener('submit', function (event) {
    event.preventDefault(); // stay on the page

    if (!form.checkValidity()) {
      form.classList.add('was-validated'); // show the red messages
      form.querySelector(':invalid').focus(); // jump to the first error
      formSuccess.classList.add('d-none');
      return;
    }

    // read the values from the form
    const data = new FormData(form);
    const name = data.get('name').trim();
    const topic = data.get('topic');

    formSuccess.textContent = 'Thank you, ' + name + '! Your message about ' + topic +
      ' is ready. I will reply to ' + data.get('email') + ' soon.';
    formSuccess.classList.remove('d-none');

    form.reset();
    form.classList.remove('was-validated');
  });


  // 7. Project details modal (Lab 2 pattern)
  // One modal for all projects: before it opens, we copy the
  // data-* texts of the clicked card into it.
  const projectModal = document.getElementById('projectModal');

  projectModal.addEventListener('show.bs.modal', function (event) {
    const card = event.relatedTarget; // the card that was clicked
    document.getElementById('projectModalLabel').textContent = card.dataset.title;
    document.getElementById('projectModalMeta').textContent = card.dataset.meta;
    document.getElementById('projectModalText').textContent = card.dataset.text;
  });

});
