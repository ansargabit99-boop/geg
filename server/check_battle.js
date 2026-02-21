const fs = require('fs');
try {
    console.log("Attempting to require ./routes/battle.js");
    const battle = require('./routes/battle');
    console.log("Success!");
} catch (e) {
    console.error("Failed to require:", e);
    fs.writeFileSync('error_stack.txt', e.stack || 'No stack', { encoding: 'utf8' });
    fs.writeFileSync('error_msg.txt', e.message || 'No message', { encoding: 'utf8' });
}
