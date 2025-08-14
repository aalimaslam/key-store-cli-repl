const path = require("path");
const fs = require("fs");
const readline = require("readline");
const chalk = require('chalk');

const store_file = path.join(__dirname, "data.json");

if (!fs.existsSync(store_file)) {
    fs.writeFileSync(store_file, JSON.stringify({}), "utf-8");
}

let dataStored = JSON.parse(fs.readFileSync(store_file, "utf-8"));
const cachedData = new Map(Object.entries(dataStored));

let dirty = false;

setInterval(() => {
    if (dirty) {
        fs.writeFile(
            store_file,
            JSON.stringify(Object.fromEntries(cachedData), null, 2),
            (err) => {
                if (err) console.error("Error writing to file:", err);
                dirty = false;
            }
        );
    }
}, 2000);

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: chalk.bgGreenBright.bold('kv-store ≫ ')
});

console.log(chalk.yellow(`
╔═══════════════════════════════════╗
║  Simple Key-Value Store CLI REPL  ║
╚═══════════════════════════════════╝
`));

console.log(chalk.green('\nAvailable Commands:'));
console.log(chalk.white(`${chalk.cyan('set')} <key> <value>  ${chalk.gray('- Set a value')}
${chalk.cyan('get')} <key>          ${chalk.gray('- Get a value')}
${chalk.cyan('del')} <key>          ${chalk.gray('- Delete a key')}
${chalk.cyan('clear')}              ${chalk.gray('- Clear all data')}
${chalk.cyan('exit')}               ${chalk.gray('- Exit program')}\n`));

rl.prompt();

rl.on("line", (line) => {
    const [cmd, key, ...rest] = line.trim().split(" ");
    const value = rest.join(" ");

    switch (cmd) {
        case "get":
            const val = cachedData.get(key);
            if (val) {
                console.log(chalk.green('✓'), chalk.white(`${key}: ${chalk.yellow(val)}`));
            } else {
                console.log(chalk.red('✗'), 'Key not found');
            }
            break;

        case "set":
            if (!key || !value) {
                console.log(chalk.red('✗'), 'Usage: set <key> <value>');
            } else {
                cachedData.set(key, value);
                dirty = true;
                console.log(chalk.green('✓'), `Set ${chalk.cyan(key)} = ${chalk.yellow(value)}`);
            }
            break;

        case "del":
            if (!key) {
                console.log(chalk.red('✗'), 'Usage: del <key>');
            } else {
                if (cachedData.delete(key)) {
                    dirty = true;
                    console.log(chalk.green('✓'), `Deleted ${chalk.cyan(key)}`);
                } else {
                    console.log(chalk.red('✗'), 'Key not found');
                }
            }
            break;

        case "clear":
            cachedData.clear();
            dirty = true;
            console.log(chalk.yellow('⚠'), 'All keys cleared');
            break;

        case "exit":
            rl.close();
            break;

        default:
            console.log(chalk.red('✗'), 'Unknown command. Type help for available commands');
    }

    rl.prompt();
}).on("close", () => {
    if (dirty) {
        fs.writeFileSync(store_file, JSON.stringify(Object.fromEntries(cachedData), null, 2));
    }
    console.log(chalk.yellow('\nThank you for using Key-Value Store. Goodbye! 👋\n'));
    process.exit(0);
});