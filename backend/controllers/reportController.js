const mongoose = require('mongoose');
const Attendance = require('../models/Attendance');
const PDFDocument = require('pdfkit');
const { error } = require('../utils/apiResponse');

const buildMatch = ({ classId, studentId, startDate, endDate }) => {
  const match = {};
  if (classId) match.class = new mongoose.Types.ObjectId(classId);
  if (studentId) match.student = new mongoose.Types.ObjectId(studentId);
  if (startDate || endDate) {
    match.date = {};
    if (startDate) match.date.$gte = new Date(startDate);
    if (endDate) match.date.$lte = new Date(endDate);
  }
  return match;
};

// GET /api/reports/csv
const generateCSV = async (req, res) => {
  try {
    const records = await Attendance.find(buildMatch(req.query))
      .populate('student', 'name rollNumber email')
      .populate('class', 'name code')
      .sort({ date: 1 });

    const header = ['Name', 'Roll No', 'Email', 'Class', 'Class Code', 'Date', 'Status', 'Remarks'];
    const rows = records.map(r => [
      r.student?.name || '', r.student?.rollNumber || '', r.student?.email || '',
      r.class?.name || '', r.class?.code || '',
      r.date?.toISOString().split('T')[0] || '',
      r.status || '', r.remarks || ''
    ]);

    const csv = [header, ...rows].map(row => row.map(v => `"${v}"`).join(',')).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=attendance_report.csv');
    res.send(csv);
  } catch (err) { return error(res, err.message, 500); }
};

// GET /api/reports/pdf
const generatePDF = async (req, res) => {
  try {
    const records = await Attendance.find(buildMatch(req.query))
      .populate('student', 'name rollNumber')
      .populate('class', 'name code')
      .sort({ date: 1 });

    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=attendance_report.pdf');
    doc.pipe(res);

    // Title
    doc.fontSize(20).font('Helvetica-Bold').text('SmartAttend — Attendance Report', { align: 'center' });
    doc.fontSize(10).font('Helvetica').fillColor('#666').text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
    doc.moveDown(1.5);

    // Column headers
    const cols = [50, 160, 260, 340, 420, 490];
    const headers = ['Student', 'Roll No', 'Class', 'Date', 'Status', 'Remarks'];
    doc.font('Helvetica-Bold').fontSize(9).fillColor('#000');
    headers.forEach((h, i) => doc.text(h, cols[i], doc.y, { continued: i < headers.length - 1 }));
    doc.moveDown(0.3);
    doc.moveTo(50, doc.y).lineTo(545, doc.y).lineWidth(0.5).stroke('#999');
    doc.moveDown(0.5);

    // Rows
    doc.font('Helvetica').fontSize(8).fillColor('#333');
    const STATUS_COLORS = { present: '#166534', absent: '#991b1b', late: '#92400e', excused: '#5b21b6' };
    for (const r of records) {
      if (doc.y > 700) doc.addPage();
      const y = doc.y;
      const values = [
        r.student?.name || '', r.student?.rollNumber || '', r.class?.name || '',
        r.date?.toISOString().split('T')[0] || '', r.status || '', r.remarks || ''
      ];
      values.forEach((v, i) => {
        if (i === 4) doc.fillColor(STATUS_COLORS[v] || '#333');
        else doc.fillColor('#333');
        doc.text(v, cols[i], y, { width: 95, continued: i < values.length - 1 });
      });
      doc.moveDown(0.9);
    }

    doc.end();
  } catch (err) { return error(res, err.message, 500); }
};

module.exports = { generateCSV, generatePDF };
