const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User.model');
const EmployeeProfile = require('../models/EmployeeProfile.model');
const Task = require('../models/Task.model');
const Attendance = require('../models/Attendance.model');
const Performance = require('../models/Performance.model');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await EmployeeProfile.deleteMany({});
    await Task.deleteMany({});
    await Attendance.deleteMany({});
    await Performance.deleteMany({});
    console.log('Cleared existing data.');

    // Create Admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@ems.com',
      password: 'Admin@123',
      role: 'admin',
    });

    // Create Managers
    const manager1 = await User.create({ name: 'Rajesh Kumar', email: 'manager1@ems.com', password: 'Manager@123', role: 'manager' });
    const manager2 = await User.create({ name: 'Priya Sharma', email: 'manager2@ems.com', password: 'Manager@123', role: 'manager' });

    await EmployeeProfile.create([
      { userId: manager1._id, department: 'Engineering', designation: 'Engineering Manager', salary: 120000 },
      { userId: manager2._id, department: 'Design', designation: 'Design Manager', salary: 100000 },
    ]);
    await Performance.create([{ userId: manager1._id }, { userId: manager2._id }]);

    // Create Employees
    const empData = [
      { name: 'Arjun Mehta', email: 'arjun@ems.com', dept: 'Engineering', salary: 75000, desig: 'Senior Developer' },
      { name: 'Sneha Patil', email: 'sneha@ems.com', dept: 'Engineering', salary: 65000, desig: 'Developer' },
      { name: 'Vikram Nair', email: 'vikram@ems.com', dept: 'Engineering', salary: 60000, desig: 'Junior Developer' },
      { name: 'Neha Joshi', email: 'neha@ems.com', dept: 'Design', salary: 55000, desig: 'UI Designer' },
      { name: 'Rajan Singh', email: 'rajan@ems.com', dept: 'Design', salary: 52000, desig: 'UX Designer' },
    ];

    const employees = [];
    for (let i = 0; i < empData.length; i++) {
      const ed = empData[i];
      const managerId = i < 3 ? manager1._id : manager2._id;
      const emp = await User.create({ name: ed.name, email: ed.email, password: 'Employee@123', role: 'employee', managerId });
      await EmployeeProfile.create({ userId: emp._id, department: ed.dept, designation: ed.desig, salary: ed.salary });
      await Performance.create({ userId: emp._id, taskScore: Math.floor(Math.random()*40)+50, natureScore: Math.floor(Math.random()*30)+60, attendanceScore: Math.floor(Math.random()*20)+70 });
      employees.push(emp);
    }

    // Recalculate final scores
    for (const emp of employees) {
      const perf = await Performance.findOne({ userId: emp._id });
      perf.finalScore = Math.round((perf.taskScore * 0.5) + (perf.natureScore * 0.3) + (perf.attendanceScore * 0.2));
      perf.incrementEligible = perf.finalScore >= 75;
      perf.incrementSuggestion = perf.finalScore >= 90 ? 20 : perf.finalScore >= 80 ? 15 : perf.finalScore >= 75 ? 10 : 0;
      perf.tasksAssigned = Math.floor(Math.random() * 10) + 5;
      perf.tasksCompleted = Math.floor(perf.tasksAssigned * 0.8);
      perf.totalDaysPresent = Math.floor(Math.random() * 5) + 20;
      perf.totalWorkingDays = 25;
      await perf.save();
    }

    // Create Tasks
    const taskTitles = [
      'Build Authentication Module',
      'Design Dashboard UI',
      'Fix Performance Bugs',
      'Write Unit Tests',
      'Deploy to Staging',
      'Team Feature: Reporting System',
    ];
    const statuses = ['completed', 'in_progress', 'pending', 'completed', 'in_progress', 'pending'];
    const priorities = ['high', 'medium', 'low', 'high', 'medium', 'high'];

    for (let i = 0; i < taskTitles.length; i++) {
      const isTeam = i === 5;
      const assignedTo = isTeam ? [employees[0]._id, employees[1]._id] : [employees[i % employees.length]._id];
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + (i % 2 === 0 ? -3 : 7));

      await Task.create({
        title: taskTitles[i],
        description: `This is a detailed description of the task: ${taskTitles[i]}`,
        assignedBy: manager1._id,
        assignedTo,
        priority: priorities[i],
        dueDate,
        status: statuses[i],
        progressPercentage: statuses[i] === 'completed' ? 100 : statuses[i] === 'in_progress' ? 60 : 10,
        isTeamTask: isTeam,
        completedAt: statuses[i] === 'completed' ? new Date() : null,
      });
    }

    // Create Attendance for last 5 days
    for (const emp of employees) {
      for (let d = 1; d <= 5; d++) {
        const date = new Date();
        date.setDate(date.getDate() - d);
        const dateStr = date.toISOString().split('T')[0];
        const checkIn = new Date(date); checkIn.setHours(9, Math.random() > 0.3 ? 15 : 45, 0);
        const checkOut = new Date(checkIn); checkOut.setHours(18, 0, 0);
        await Attendance.create({
          userId: emp._id,
          date: dateStr,
          checkInTime: checkIn,
          checkOutTime: checkOut,
          status: checkIn.getHours() === 9 && checkIn.getMinutes() <= 30 ? 'present' : 'late',
          workHours: 8.75,
        });
      }
    }

    console.log('✅ Database seeded successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('Admin:    admin@ems.com / Admin@123');
    console.log('Manager1: manager1@ems.com / Manager@123');
    console.log('Manager2: manager2@ems.com / Manager@123');
    console.log('Employee: arjun@ems.com / Employee@123');
    console.log('\n');
    process.exit(0);
  } catch (err) {
    console.error('Seeder error:', err.message);
    process.exit(1);
  }
};

seed();
