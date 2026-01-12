import fs from 'fs';
try {
    const data = fs.readFileSync('vtest.log');
    // Try to convert from UTF-16LE to UTF-8
    const content = data.toString('utf16le');
    fs.writeFileSync('vtest_fixed.txt', content);
} catch (e) {
    fs.writeFileSync('crash_log_fixed.txt', 'Error reading crash log: ' + e.message);
}
