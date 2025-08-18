  // Expense Tracker Application
        class ExpenseTracker {
            constructor() {
                this.expenses = this.loadExpenses();
                this.filteredExpenses = [...this.expenses];
                this.categoryChart = null;
                this.trendChart = null;
                this.init();
            }

            init() {
                this.setupEventListeners();
                this.setDefaultDate();
                this.renderExpenses();
                this.updateSummary();
                this.initCharts();
            }

            setupEventListeners() {
                // Form submission
                document.getElementById('expense-form').addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.addExpense();
                });

                // Edit form submission
                document.getElementById('edit-form').addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.updateExpense();
                });

                // Filter inputs
                document.getElementById('search-input').addEventListener('input', () => this.applyFilters());
                document.getElementById('filter-category').addEventListener('change', () => this.applyFilters());
                document.getElementById('date-from').addEventListener('change', () => this.applyFilters());
                document.getElementById('date-to').addEventListener('change', () => this.applyFilters());
                document.getElementById('reset-filters').addEventListener('click', () => this.resetFilters());

                // Modal controls
                document.getElementById('close-modal').addEventListener('click', () => this.closeModal());
                document.getElementById('cancel-edit').addEventListener('click', () => this.closeModal());

                // Close modal on backdrop click
                document.getElementById('edit-modal').addEventListener('click', (e) => {
                    if (e.target.id === 'edit-modal') {
                        this.closeModal();
                    }
                });
            }

            setDefaultDate() {
                const today = new Date().toISOString().split('T')[0];
                document.getElementById('expense-date').value = today;
            }

            addExpense() {
                const date = document.getElementById('expense-date').value;
                const category = document.getElementById('expense-category').value;
                const description = document.getElementById('expense-description').value;
                const amount = parseFloat(document.getElementById('expense-amount').value);

                if (!date || !category || !description || !amount) {
                    alert('Please fill in all fields');
                    return;
                }
                
                // Show success feedback
                this.showNotification('Expense added successfully!', 'success');
                
                const expense = {
                    id: Date.now().toString(),
                    date,
                    category,
                    description,
                    amount,
                    timestamp: new Date().toISOString()
                };

                this.expenses.unshift(expense);
                this.saveExpenses();
                this.applyFilters();
                this.updateSummary();
                this.updateCharts();
                this.resetForm();

            }

            updateExpense() {
                const id = document.getElementById('edit-expense-id').value;
                const date = document.getElementById('edit-date').value;
                const category = document.getElementById('edit-category').value;
                const description = document.getElementById('edit-description').value;
                const amount = parseFloat(document.getElementById('edit-amount').value);

                const expenseIndex = this.expenses.findIndex(exp => exp.id === id);
                if (expenseIndex !== -1) {
                    this.expenses[expenseIndex] = {
                        ...this.expenses[expenseIndex],
                        date,
                        category,
                        description,
                        amount
                    };

                    this.saveExpenses();
                    this.applyFilters();
                    this.updateSummary();
                    this.updateCharts();
                    this.closeModal();
                    this.showNotification('Expense updated successfully!', 'success');
                }
            }

            deleteExpense(id) {
                if (confirm('Are you sure you want to delete this expense?')) {
                    this.expenses = this.expenses.filter(exp => exp.id !== id);
                    this.saveExpenses();
                    this.applyFilters();
                    this.updateSummary();
                    this.updateCharts();
                    this.showNotification('Expense deleted successfully!', 'success');
                }
            }

            editExpense(id) {
                const expense = this.expenses.find(exp => exp.id === id);
                if (expense) {
                    document.getElementById('edit-expense-id').value = expense.id;
                    document.getElementById('edit-date').value = expense.date;
                    document.getElementById('edit-category').value = expense.category;
                    document.getElementById('edit-description').value = expense.description;
                    document.getElementById('edit-amount').value = expense.amount;
                    this.openModal();
                }
            }

            applyFilters() {
                const searchTerm = document.getElementById('search-input').value.toLowerCase();
                const categoryFilter = document.getElementById('filter-category').value;
                const dateFrom = document.getElementById('date-from').value;
                const dateTo = document.getElementById('date-to').value;

                this.filteredExpenses = this.expenses.filter(expense => {
                    const matchesSearch = expense.description.toLowerCase().includes(searchTerm);
                    const matchesCategory = !categoryFilter || expense.category === categoryFilter;
                    const matchesDateFrom = !dateFrom || expense.date >= dateFrom;
                    const matchesDateTo = !dateTo || expense.date <= dateTo;

                    return matchesSearch && matchesCategory && matchesDateFrom && matchesDateTo;
                });

                this.renderExpenses();
            }

            resetFilters() {
                document.getElementById('search-input').value = '';
                document.getElementById('filter-category').value = '';
                document.getElementById('date-from').value = '';
                document.getElementById('date-to').value = '';
                this.applyFilters();
            }

            renderExpenses() {
                const tableBody = document.getElementById('expense-table-body');
                const cardsContainer = document.getElementById('expense-cards');
                const emptyState = document.getElementById('empty-state');
                const expenseCount = document.getElementById('expense-count');

                // Update count
                expenseCount.textContent = `${this.filteredExpenses.length} expense${this.filteredExpenses.length !== 1 ? 's' : ''}`;

                if (this.filteredExpenses.length === 0) {
                    tableBody.innerHTML = '';
                    cardsContainer.innerHTML = '';
                    emptyState.classList.remove('hidden');
                    return;
                }

                emptyState.classList.add('hidden');

                // Render table for desktop
                tableBody.innerHTML = this.filteredExpenses.map(expense => `
                    <tr class="border-b border-border hover:bg-secondary-50 transition-colors">
                        <td class="py-3 px-4 text-text-primary">${this.formatDate(expense.date)}</td>
                        <td class="py-3 px-4">
                            <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${this.getCategoryColor(expense.category)}">
                                ${this.getCategoryIcon(expense.category)} ${expense.category}
                            </span>
                        </td>
                        <td class="py-3 px-4 text-text-primary">${expense.description}</td>
                        <td class="py-3 px-4 text-right font-medium text-text-primary">₦${expense.amount.toFixed(2)}</td>
                        <td class="py-3 px-4 text-center">
                            <div class="flex justify-center space-x-2">
                                <button class="edit-btn text-primary hover:text-primary-700 transition-colors" data-id="${expense.id}">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                                    </svg>
                                </button>
                                <button class="delete-btn text-error hover:text-red-700 transition-colors" data-id="${expense.id}">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                                    </svg>
                                </button>
                            </div>
                        </td>
                    </tr>
                `).join('');

                // Render cards for mobile
                cardsContainer.innerHTML = this.filteredExpenses.map(expense => `
                    <div class="expense-card bg-surface border border-border rounded-lg p-4 mb-4">
                        <div class="flex justify-between items-start mb-3">
                            <div>
                                <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${this.getCategoryColor(expense.category)}">
                                    ${this.getCategoryIcon(expense.category)} ${expense.category}
                                </span>
                                <p class="text-sm text-text-secondary mt-1">${this.formatDate(expense.date)}</p>
                            </div>
                            <div class="text-right">
                                <p class="text-lg font-semibold text-text-primary">₦${expense.amount.toFixed(2)}</p>
                            </div>
                        </div>
                        <p class="text-text-primary mb-3">${expense.description}</p>
                        <div class="actions flex justify-end space-x-2">
                            <button class="edit-btn text-primary hover:text-primary-700 transition-colors p-1" data-id="${expense.id}">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                                </svg>
                            </button>
                            <button class="delete-btn text-error hover:text-red-700 transition-colors p-1" data-id="${expense.id}">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                                </svg>
                            </button>
                        </div>
                    </div>
                `).join('');
            }

            updateSummary() {
                const today = new Date();
                const todayStr = today.toISOString().split('T')[0];

                // Calculate week start (Sunday)
                const weekStart = new Date(today);
                weekStart.setDate(today.getDate() - today.getDay());
                const weekStartStr = weekStart.toISOString().split('T')[0];

                // Calculate month start
                const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
                const monthStartStr = monthStart.toISOString().split('T')[0];

                const todayTotal = this.expenses
                    .filter(exp => exp.date === todayStr)
                    .reduce((sum, exp) => sum + exp.amount, 0);

                const weekTotal = this.expenses
                    .filter(exp => exp.date >= weekStartStr)
                    .reduce((sum, exp) => sum + exp.amount, 0);

                const monthTotal = this.expenses
                    .filter(exp => exp.date >= monthStartStr)
                    .reduce((sum, exp) => sum + exp.amount, 0);

                document.getElementById('today-total').textContent = `₦${todayTotal.toFixed(2)}`;
                document.getElementById('week-total').textContent = `₦${weekTotal.toFixed(2)}`;
                document.getElementById('month-total').textContent = `₦${monthTotal.toFixed(2)}`;
            }

            initCharts() {
                this.initCategoryChart();
                this.initTrendChart();
                this.updateCharts();
            }

            initCategoryChart() {
                const ctx = document.getElementById('category-chart').getContext('2d');
                this.categoryChart = new Chart(ctx, {
                    type: 'pie',
                    data: {
                        labels: [],
                        datasets: [{
                            data: [],
                            backgroundColor: [
                                '#2563EB', // Primary
                                '#10B981', // Accent
                                '#D97706', // Warning
                                '#DC2626', // Error
                                '#64748B', // Secondary
                                '#8B5CF6'  // Purple
                            ],
                            borderWidth: 2,
                            borderColor: '#FFFFFF'
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: {
                                position: 'bottom',
                                labels: {
                                    padding: 20,
                                    usePointStyle: true
                                }
                            }
                        }
                    }
                });
                
            }

            initTrendChart() {
                const ctx = document.getElementById('trend-chart').getContext('2d');
                this.trendChart = new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: [],
                        datasets: [{
                            label: 'Daily Spending',
                            data: [],
                            backgroundColor: '#2563EB',
                            borderColor: '#1D4ED8',
                            borderWidth: 1,
                            borderRadius: 4
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                            y: {
                                beginAtZero: true,
                                ticks: {
                                    callback: function (value) {
                                        return '₦' + value.toFixed(2);
                                    }
                                }
                            }
                        },
                        plugins: {
                            legend: {
                                display: false
                            }
                        }
                    }
                });
                
            }

            updateCharts() {
                this.updateCategoryChart();
                this.updateTrendChart();
            }

            updateCategoryChart() {
                const categoryTotals = {};
                this.expenses.forEach(expense => {
                    categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
                });

                const labels = Object.keys(categoryTotals);
                const data = Object.values(categoryTotals);

                this.categoryChart.data.labels = labels;
                this.categoryChart.data.datasets[0].data = data;
                this.categoryChart.update();
            }

            updateTrendChart() {
                // Get last 7 days
                const last7Days = [];
                const dailyTotals = {};

                for (let i = 6; i >= 0; i--) {
                    const date = new Date();
                    date.setDate(date.getDate() - i);
                    const dateStr = date.toISOString().split('T')[0];
                    last7Days.push(dateStr);
                    dailyTotals[dateStr] = 0;
                }

                this.expenses.forEach(expense => {
                    if (dailyTotals.hasOwnProperty(expense.date)) {
                        dailyTotals[expense.date] += expense.amount;
                    }
                });

                const labels = last7Days.map(date => this.formatDate(date, true));
                const data = last7Days.map(date => dailyTotals[date]);

                this.trendChart.data.labels = labels;
                this.trendChart.data.datasets[0].data = data;
                this.trendChart.update();
            }

            getCategoryIcon(category) {
                const icons = {
                    'Food': '🍽️',
                    'Transport': '🚗',
                    'Shopping': '🛍️',
                    'Entertainment': '🎬',
                    'Health': '🏥',
                    'Other': '📝'
                };
                return icons[category] || '📝';
            }

            getCategoryColor(category) {
                const colors = {
                    'Food': 'bg-primary-100 text-primary-700',
                    'Transport': 'bg-accent-100 text-accent-700',
                    'Shopping': 'bg-warning-100 text-warning-700',
                    'Entertainment': 'bg-purple-100 text-purple-700',
                    'Health': 'bg-error-100 text-error-700',
                    'Other': 'bg-secondary-100 text-secondary-700'
                };
                return colors[category] || 'bg-secondary-100 text-secondary-700';
            }

            formatDate(dateStr, short = false) {
                const date = new Date(dateStr + 'T00:00:00');
                if (short) {
                    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                }
                return date.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                });
            }

            openModal() {
                document.getElementById('edit-modal').classList.remove('hidden');
                document.body.style.overflow = 'hidden';
            }

            closeModal() {
                document.getElementById('edit-modal').classList.add('hidden');
                document.body.style.overflow = 'auto';
            }

            resetForm() {
                document.getElementById('expense-form').reset();
                this.setDefaultDate();
            }

            showNotification(message, type = 'info') {
                // Simple notification - could be enhanced with a proper notification system
                const notification = document.createElement('div');
                notification.className = `fixed top-20 right-4 z-50 px-4 py-2 rounded-lg shadow-lg text-white transition-all duration-300 ${type === 'success' ? 'bg-success' :
                    type === 'error' ? 'bg-error' : 'bg-primary'
                    }`;
                notification.textContent = message;

                document.body.appendChild(notification);

                setTimeout(() => {
                    notification.style.opacity = '0';
                    setTimeout(() => {
                        document.body.removeChild(notification);
                    }, 300);
                }, 3000);
            }

            loadExpenses() {
                try {
                    const stored = localStorage.getItem('expenses');
                    return stored ? JSON.parse(stored) : [];
                } catch (error) {
                    console.error('Error loading expenses:', error);
                    return [];
                }
            }

            saveExpenses() {
                try {
                    localStorage.setItem('expenses', JSON.stringify(this.expenses));
                } catch (error) {
                    console.error('Error saving expenses:', error);
                    this.showNotification('Error saving data', 'error');
                }
            }
        }

document.addEventListener("DOMContentLoaded", () => {
  // Initialize the application
  const expenseTracker = new ExpenseTracker();

  // Handle clicks for edit and delete
  document.addEventListener("click", (e) => {
    const editBtn = e.target.closest(".edit-btn");
    const deleteBtn = e.target.closest(".delete-btn");

    if (editBtn) {
      const expenseId = editBtn.dataset.id;
      console.log("Edit clicked:", expenseId);
      expenseTracker.editExpense(expenseId); // Call edit function
    }

    if (deleteBtn) {
      const expenseId = deleteBtn.dataset.id;
      console.log("Delete clicked:", expenseId);
      expenseTracker.deleteExpense(expenseId); // Call delete function
    }
  });

});

    
   