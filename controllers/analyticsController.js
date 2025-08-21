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
    const todos = await Todo.find({});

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

    // Get all todos created within the date range
    const todos = await Todo.find({
      createdAt: { $gte: startDate, $lte: endDate },
    });

    console.log('todos: ', todos);
    // Calculate statistics
    const created = todos.filter((todo) =>
      moment(todo.createdAt).isBetween(startDate, endDate, null, '[]')
    );

    // For in-progress and completed, we need to check if the state change happened within the date range
    const inProgress = todos.filter(
      (todo) => todo.state === 'in-progress' && todo.inProgressAt
    );

    const completed = todos.filter(
      (todo) => todo.state === 'completed' && todo.doneAt
    );

    // Not completed = created but not in-progress or completed
    const notCompleted = todos.filter(
      (todo) =>
        todo.state === 'not-started' ||
        (todo.state !== 'in-progress' && todo.state !== 'completed')
    );

    // Total unique todos in the date range
    const total = todos.length;

    res.status(200).json({
      period: {
        startDate: moment(startDate).valueOf(),
        endDate: moment(endDate).valueOf(),
      },
      statistics: {
        total,
        created: created.length,
        inProgress: inProgress.length,
        completed: completed.length,
        notCompleted: notCompleted.length,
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
    const now = moment();

    // Lấy tất cả các task đã hoàn thành
    const todos = await Todo.find({
      state: 'completed',
      doneAt: { $exists: true, $ne: null },
      deadline: { $exists: true, $ne: null },
    });

    // Hàm hỗ trợ chuyển đổi định dạng ngày
    const getMoment = (dateObj) => {
      if (!dateObj) return null;
      if (dateObj.$numberLong) {
        return moment(parseInt(dateObj.$numberLong));
      }
      return moment(dateObj);
    };

    // Khởi tạo bộ đếm
    let onTime = 0; // Đúng hạn
    let late = 0; // Trễ hạn
    let early = 0; // Sớm hơn hạn
    let total = 0; // Tổng số task đã hoàn thành

    // Xử lý từng task
    todos.forEach((todo) => {
      const deadline = getMoment(todo.deadline);
      const doneAt = getMoment(todo.doneAt);

      if (!deadline || !doneAt) return; // Bỏ qua nếu thiếu thông tin

      total++;

      if (doneAt.isSameOrBefore(deadline, 'minute')) {
        // Kiểm tra nếu hoàn thành sớm hơn 1 ngày
        if (doneAt.isBefore(deadline.subtract(1, 'day'))) {
          early++;
        } else {
          onTime++;
        }
      } else {
        late++;
      }
    });

    // Tính tổng số task đã xử lý
    const totalProcessed = onTime + late + early;

    // Tính phần trăm
    const calculatePercentage = (count) => {
      return totalProcessed > 0
        ? ((count / totalProcessed) * 100).toFixed(2)
        : '0.00';
    };

    res.status(200).json({
      period: {
        startDate: startDate.getTime(),
        endDate: endDate.getTime(),
      },
      totalCompleted: totalProcessed,
      statistics: {
        onTime: {
          name: 'Đúng deadline',
          data: {
            count: onTime,
            percentage: calculatePercentage(onTime),
          },
        },
        early: {
          name: 'Sớm deadline',
          data: {
            count: early,
            percentage: calculatePercentage(early),
          },
        },
        late: {
          name: 'Trễ deadline',
          data: {
            count: late,
            percentage: calculatePercentage(late),
          },
        },
      },
    });
  } catch (error) {
    console.error('Performance analytics error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export { getTodoAnalytics, getTodoSummary, getTodoPerformance };
