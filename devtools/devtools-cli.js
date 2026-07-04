#!/usr/bin/env node

// DevTools CLI - Integration with OpenCode workflow
// Usage: node devtools-cli.js <command> [args]
// Commands: schema, session, snippet, test, css, chunk

import fs from 'fs';
import path from 'path';

// Hardcode paths to avoid resolve() stripping the last directory segment
const DEVTOOLS_DIR = '/home/jake/repos/SavanaTattoos/devtools';
const PROJECT_ROOT = '/home/jake/repos/SavanaTattoos';
const SNIPPETS_DIR = path.join(DEVTOOLS_DIR, 'snippets');

// ANSI colors
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  bold: '\x1b[1m'
};

function log(msg, color = 'reset') {
  console.log(`${colors[color]}${msg}${colors.reset}`);
}

async function handleSchema() {
  log('📋 Schema Reference Tool', 'cyan');
  log('=========================', 'cyan');
  
  const schemaFile = path.join(DEVTOOLS_DIR, 'schema-reference.md');
  const content = fs.readFileSync(schemaFile, 'utf8');
  
  // Parse tables from schema
  const tables = content.match(/### `(\w+)`/g)?.map(t => t.replace('### ', '')) || [];
  
  log(`\n📊 Tables found: ${tables.length}`, 'yellow');
  tables.forEach((table, i) => {
    log(`  ${i + 1}. ${table}`, 'green');
  });
  
  log('\n💡 To view full schema, open: devtools/schema-reference.md', 'blue');
}

async function handleSession() {
  log('📝 Session Memory Tool', 'cyan');
  log('=====================', 'cyan');
  
  const sessionFile = path.join(DEVTOOLS_DIR, 'session-memory.md');
  const content = fs.readFileSync(sessionFile, 'utf8');
  
  // Extract current state
  const statusMatch = content.match(/\*\*Status:\*\* (.+)/);
  const currentSession = content.match(/\*\*Current Session:\*\* (.+)/);
  
  if (statusMatch) {
    log(`\n📌 Current Status: ${statusMatch[1]}`, 'yellow');
  }
  if (currentSession) {
    log(`🔗 Current Session: ${currentSession[1]}`, 'blue');
  }
  
  log('\n💡 Edit this file to update session context', 'blue');
}

async function handleSnippet(name) {
  log('🧩 Snippet Tool', 'cyan');
  log('================', 'cyan');
  
  if (!name) {
    // List all snippets
    const snippetsDir = path.join(DEVTOOLS_DIR, 'snippets');
    const categories = fs.readdirSync(snippetsDir);
    
    log('\n📁 Available Categories:', 'yellow');
    categories.forEach(cat => {
      const catPath = path.join(snippetsDir, cat);
      if (fs.statSync(catPath).isDirectory()) {
        const files = fs.readdirSync(catPath);
        log(`\n  ${cat}/`, 'green');
        files.forEach(file => {
          log(`    - ${file}`, 'cyan');
        });
      }
    });
    return;
  }
  
  // Find snippet file
  const snippetFile = path.join(SNIPPETS_DIR, `${name}.js`);
  if (fs.existsSync(snippetFile)) {
    const content = fs.readFileSync(snippetFile, 'utf8');
    log(`\n📄 Snippet: ${name}`, 'green');
    log('---', 'reset');
    log(content);
    log('---', 'reset');
  } else {
    log(`❌ Snippet not found: ${name}`, 'red');
    log('💡 Run without args to see all available snippets', 'blue');
  }
}

async function handleTest() {
  log('🧪 Test Runner Tool', 'cyan');
  log('===================', 'cyan');
  
  const testFile = path.join(DEVTOOLS_DIR, 'tests', 'quick-test.html');
  if (fs.existsSync(testFile)) {
    log('\n✓ Test runner found: devtools/tests/quick-test.html', 'green');
    log('💡 Open this file in a browser to run manual tests', 'blue');
  } else {
    log('❌ Test runner not found', 'red');
  }
}

async function handleCSS(className) {
  log('🎨 CSS Dependency Tool', 'cyan');
  log('======================', 'cyan');
  
  if (!className) {
    // Find all CSS files
    const cssFiles = fs.readdirSync(PROJECT_ROOT).filter(f => f.endsWith('.css'));
    
    log('\n📄 CSS Files Found:', 'yellow');
    cssFiles.forEach(file => {
      const stats = fs.statSync(path.join(PROJECT_ROOT, file));
      log(`  ${file} (${Math.round(stats.size / 1024)} KB)`, 'green');
    });
    
    log('\n💡 Usage: node devtools-cli.js css <className>', 'blue');
    return;
  }
  
  // Search for class in CSS files
  log(`\n🔍 Searching for class: .${className}`, 'yellow');
  
  const cssFiles = fs.readdirSync(PROJECT_ROOT).filter(f => f.endsWith('.css'));
  let found = false;
  
  for (const file of cssFiles) {
    const content = fs.readFileSync(path.join(PROJECT_ROOT, file), 'utf8');
    if (content.includes(`.${className}`)) {
      log(`\n✅ Found in ${file}`, 'green');
      
      // Extract the CSS rule
      const regex = new RegExp(`\\\\.${className}\\\\s*{[^}]*}`, 'g');
      const matches = content.match(regex);
      if (matches) {
        log('   Styles:', 'cyan');
        matches.forEach(match => {
          log(`   ${match}`, 'reset');
        });
      }
      found = true;
    }
  }
  
  if (!found) {
    log(`❌ Class .${className} not found in any CSS file`, 'red');
  }
  
  log('\n💡 For JS event listeners, check admin.js for document.querySelectorAll or setupDelegation calls', 'blue');
}

async function handleChunk() {
  log('📖 File Chunk Tool', 'cyan');
  log('==================', 'cyan');
  
  log('\n📊 admin.js Structure:', 'yellow');
  log('  Lines 1-200:    Setup, init, auth', 'cyan');
  log('  Lines 200-600:  Lead management (CRUD)', 'cyan');
  log('  Lines 600-1200: Scheduler/calendar logic', 'cyan');
  log('  Lines 1200-1800: Client profiles', 'cyan');
  log('  Lines 1800-2200: Site management', 'cyan');
  log('  Lines 2200-2267: Utilities, helpers', 'cyan');
  
  log('\n💡 Use: read_file("admin.js", offset=<start>, limit=<length>)', 'blue');
  log('   Example: read_file("admin.js", offset=200, limit=400)', 'blue');
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  
  if (!command || command === 'help' || command === '--help') {
    log('DevTools CLI - SavanaTattoos', 'bold');
    log('===========================', 'bold');
    log('\nUsage: node devtools-cli.js <command> [args]\n', 'cyan');
    log('Commands:', 'yellow');
    log('  schema              Show database schema summary', 'green');
    log('  session             Show session memory status', 'green');
    log('  snippet [name]      List or view snippets', 'green');
    log('  test                Check test runner status', 'green');
    log('  css <className>     Find CSS class definition', 'green');
    log('  chunk               Show file chunk navigation', 'green');
    log('  help                Show this help message', 'green');
    return;
  }
  
  try {
    switch (command) {
      case 'schema':
        await handleSchema();
        break;
      case 'session':
        await handleSession();
        break;
      case 'snippet':
        await handleSnippet(args[1]);
        break;
      case 'test':
        await handleTest();
        break;
      case 'css':
        await handleCSS(args[1]);
        break;
      case 'chunk':
        await handleChunk();
        break;
      default:
        log(`❌ Unknown command: ${command}`, 'red');
        log('💡 Run with --help to see available commands', 'blue');
    }
  } catch (error) {
    log(`\n❌ Error: ${error.message}`, 'red');
    console.error(error);
  }
}

main();
