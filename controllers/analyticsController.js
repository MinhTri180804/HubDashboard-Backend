import Todo from '../models/todoModel.js';
import moment from 'moment';

// @desc    Get todo analytics
// @route   GET /api/analytics/todos
// @access  Public
const getTodoAnalytics = async (req, res) => {
  try {
    // Parse pagination parameters
    const page = parseInt(req.query.page) || 1;
    const pageSize = 7; // Fixed page size of 7 items per page

    // Always use default range: August 1, 2025 to current date
    const now = moment();
    const start = moment('2025-08-01').startOf('day');
    const end = now.endOf('day');
    const groupBy = 'day';
    const dateFormat = 'YYYY-MM-DD';

    // Generate date periods for the response with timestamps
    const datePeriods = [];
    const currentDate = start.clone();

    while (currentDate.isSameOrBefore(end, groupBy)) {
      const periodStart = currentDate.clone();
      const periodEnd =
        groupBy === 'day'
          ? currentDate.clone().endOf('day')
          : groupBy === 'week'
          ? currentDate.clone().endOf('week')
          : currentDate.clone().endOf('month');

      datePeriods.push({
        label: currentDate.format(dateFormat),
        start: periodStart.valueOf(),
        end: periodEnd.valueOf(),
      });

      currentDate.add(1, groupBy === 'week' ? 'weeks' : 'days');
    }

    // Get all todos that were active during the date range
    // We need to get all todos and filter them in memory due to $numberLong format
    const todos = await Todo.find({}).populate('state');

    // Initialize result object with the metrics we want to track
    const result = datePeriods.reduce((acc, period) => {
      acc[period.label] = {
        created: 0, // Number of todos created in this period
        inProgress: 0, // Number of todos marked as in-progress in this period
        completed: 0, // Number of todos completed in this period
        date: period.start, // The start timestamp of the period
      };
      return acc;
    }, {});

    // Process each todo and update the metrics
    todos.forEach((todo) => {
      // Handle both Date objects and $numberLong format
      const getDateValue = (dateObj) => {
        if (!dateObj) return null;
        // If it's in $numberLong format
        if (dateObj.$numberLong) {
          return moment(parseInt(dateObj.$numberLong));
        }
        // If it's already a Date object
        return moment(dateObj);
      };

      const createdAt = getDateValue(todo.createdAt);
      const inProgressAt = getDateValue(todo.inProgressAt);
      const doneAt = getDateValue(todo.doneAt);

      // For each time period, check if the todo was created, in-progress, or completed
      datePeriods.forEach((period) => {
        const periodStart = moment(period.start);
        const periodEnd = moment(period.end);

        // Check if todo was created in this period
        if (createdAt.isBetween(periodStart, periodEnd, null, '[]')) {
          result[period.label].created += 1;
        }

        // Check if todo was marked as in-progress in this period
        if (
          inProgressAt &&
          inProgressAt.isBetween(periodStart, periodEnd, null, '[]')
        ) {
          result[period.label].inProgress += 1;
        } else if (
          inProgressAt &&
          inProgressAt.isBefore(periodEnd) &&
          (!doneAt || doneAt.isAfter(periodEnd))
        ) {
          // Count todos that are in-progress during this period but not completed yet
          result[period.label].inProgress += 1;
        }

        // Check if todo was completed in this period
        if (doneAt && doneAt.isBetween(periodStart, periodEnd, null, '[]')) {
          result[period.label].completed += 1;
        }
      });
    });

    // Convert result object to array and sort by date in descending order (newest first)
    let analyticsData = Object.values(result).sort((a, b) => b.date - a.date);

    // Calculate pagination
    const totalItems = analyticsData.length;
    const totalPages = Math.ceil(totalItems / pageSize);
    const currentPage = Math.min(Math.max(1, page), totalPages || 1);
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, totalItems);

    // Get paginated data
    const paginatedData = analyticsData.slice(startIndex, endIndex);

    res.status(200).json({
      pagination: {
        currentPage,
        pageSize,
        totalItems,
        totalPages,
        hasNextPage: currentPage < totalPages,
        hasPreviousPage: currentPage > 1,
      },
      period: groupBy,
      startDate: start.valueOf(),
      endDate: end.valueOf(),
      data: paginatedData,
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get todo summary statistics
// @route   GET /api/analytics/todos/summary
// @access  Public
const getTodoSummary = async (req, res) => {
  try {
    const startDate = moment('2025-08-01').startOf('day').toDate();
    const endDate = moment().endOf('day').toDate();

    // Get all todos created within the date range with state populated
    const todos = await Todo.find({
      createdAt: { $gte: startDate, $lte: endDate },
    }).populate('state');

    // Total number of todos created in the period
    const total = todos.length;

    // Filter todos by their state
    const pending = todos.filter((todo) => todo.state?.name === 'pending');
    const inProgress = todos.filter(
      (todo) => todo.state?.name === 'in progress'
    );
    const completed = todos.filter((todo) => todo.state?.name === 'completed');

    // Not completed = total - completed
    const notCompleted = total - completed.length;

    res.status(200).json({
      period: {
        startDate: moment(startDate).valueOf(),
        endDate: moment(endDate).valueOf(),
      },
      statistics: {
        created: total,
        pending: pending.length,
        inProgress: inProgress.length,
        completed: completed.length,
        notCompleted,
      },
    });
  } catch (error) {
    console.error('Summary analytics error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get todo performance statistics based on deadlines
// @route   GET /api/analytics/todos/performance
// @access  Public
const getTodoPerformance = async (req, res) => {
  try {
    const startDate = moment('2025-08-01').startOf('day').toDate();
    const endDate = moment().endOf('day').toDate();

    // Get all completed todos with state populated
    const todos = await Todo.find({
      'doneAt': { $exists: true, $ne: null },
      'deadline': { $exists: true, $ne: null }
    }).populate({
      path: 'state',
      match: { name: 'completed' },
      select: 'name'
    });

    // Filter out todos that don't have the 'completed' state
    const completedTodos = todos.filter(todo => todo.state);

    // Helper function to convert date objects to moment
    const getMoment = (dateObj) => {
      if (!dateObj) return null;
      if (dateObj.$numberLong) {
        return moment(parseInt(dateObj.$numberLong));
      }
      return moment(dateObj);
    };

    // Initialize counters
    const stats = {
      onTime: { count: 0, name: 'Đúng deadline' },
      early: { count: 0, name: 'Sớm deadline' },
      late: { count: 0, name: 'Trễ deadline' }
    };

    // Process each completed todo
    completedTodos.forEach((todo) => {
      const deadline = getMoment(todo.deadline);
      const doneAt = getMoment(todo.doneAt);

      if (!deadline || !doneAt) return;

      if (doneAt.isAfter(deadline, 'minute')) {
        stats.late.count++;
      } else if (doneAt.isBefore(deadline.subtract(1, 'day'))) {
        stats.early.count++;
      } else {
        stats.onTime.count++;
      }
    });

    const totalProcessed = completedTodos.length;

    // Calculate percentages and prepare response
    const result = Object.entries(stats).reduce((acc, [key, { count, name }]) => {
      const percentage = totalProcessed > 0 
        ? ((count / totalProcessed) * 100).toFixed(2)
        : '0.00';
      
      acc[key] = {
        name,
        data: {
          count,
          percentage
        }
      };
      return acc;
    }, {});

    res.status(200).json({
      period: {
        startDate: startDate.getTime(),
        endDate: endDate.getTime(),
      },
      totalCompleted: totalProcessed,
      statistics: result
    });
  } catch (error) {
    console.error('Performance analytics error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export { getTodoAnalytics, getTodoSummary, getTodoPerformance };
