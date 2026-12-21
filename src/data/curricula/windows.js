export const WINDOWS_TRACK = {
  id: 'windows',
  name: 'Windows Commands',
  shortCode: 'Cmd',
  tagline: 'Master CMD internal tools, utilities, and Windows networking.',
  description:
    'Learn Windows Command Prompt from the ground up: internal commands (dir, cd, type, copy, del), external utilities (xcopy, robocopy, findstr, tree), system administration (systeminfo, tasklist, sfc), and networking (ipconfig, tracert, nslookup, netsh, ping).',
  level: 'Beginner → Advanced',
  duration: '8 hrs',
  accent: 'sky',
  badgeBg: 'bg-sky-600 text-white',
  softBg: 'bg-sky-500/10 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
  ringColor: 'group-hover:border-sky-500/50',
  barColor: 'bg-sky-500',
  iconBg: 'from-sky-500 to-blue-700',
  lessons: [
    // BEGINNER
    {
      id: 'win-1',
      level: 'Beginner',
      title: 'CMD Internal Commands: DIR, CD & CLS',
      duration: '8 min',
      summary: 'Start navigating drives and folders using built-in Command Prompt commands.',
      concept:
        'CMD internal commands are built directly into cmd.exe — no separate .exe file is needed. Use DIR to list directory contents (with switches like /W wide or /A hidden), CD (or cd..) to move between folders, and CLS to clear the screen. Commands are case-insensitive!',
      keyTerms: [
        { term: 'Internal Command', definition: 'Built right inside cmd.exe (e.g. DIR, CD, CLS, ECHO, TYPE).' },
        { term: 'Switch (/)', definition: 'Windows CMD options start with a forward slash like /A, /W, or /S.' },
        { term: 'DIR', definition: 'Lists files, sizes, dates, and subdirectories in the current path.' },
      ],
      code: `REM List contents in wide format
DIR /W

REM Move into Projects and back up
CD Projects
DIR
CD ..

REM Clear the terminal screen
CLS`,
      terminalCmd: 'dir',
      tip: 'Add /? after almost any Windows command (like DIR /?) to see its built-in help.',
      quiz: [
        {
          question: 'Which command clears the Windows Command Prompt screen?',
          options: ['clear', 'cls', 'erase', 'reset'],
          answer: 1,
          explanation: 'CLS stands for Clear Screen in Windows CMD.',
        },
        {
          question: 'What symbol begins most Windows CMD switches (like /W or /A)?',
          options: ['-', '--', '/', '\\'],
          answer: 2,
          explanation: 'Windows CMD uses forward slashes (/) for command switches.',
        },
      ],
    },
    {
      id: 'win-2',
      level: 'Beginner',
      title: 'Creating & Reading Files: MD, TYPE & ECHO',
      duration: '9 min',
      summary: 'Create folders, generate empty files, write text, and display file contents.',
      concept:
        'CMD has no touch command — instead use type nul > file.txt to create an empty file. Use MD (or MKDIR) to create directories, ECHO text > file.txt to write content (>> to append), and TYPE filename to display the contents.',
      keyTerms: [
        { term: 'MD / MKDIR', definition: 'Internal command that creates one or more new directories.' },
        { term: 'TYPE', definition: 'Displays the contents of a text file inside the console.' },
        { term: 'type nul >', definition: 'Idiomatic CMD trick to create a brand-new empty file.' },
      ],
      code: `REM Create a practice folder
MD LabNotes

REM Create an empty file using nul redirection
type nul > LabNotes\\todo.txt

REM Write and read back lines
ECHO Practice Windows CMD > LabNotes\\todo.txt
ECHO Review networking tools >> LabNotes\\todo.txt
TYPE LabNotes\\todo.txt`,
      terminalCmd: 'type welcome.txt',
      tip: 'Use backslashes (\\) as path separators on Windows, e.g. Documents\\cmd-notes.txt.',
      quiz: [
        {
          question: 'Which CMD command displays the contents of a text file?',
          options: ['cat', 'show', 'type', 'read'],
          answer: 2,
          explanation: 'TYPE prints the contents of a text file directly to the console.',
        },
        {
          question: 'How do you create an empty file in Windows CMD?',
          options: ['touch file.txt', 'type nul > file.txt', 'dir > file.txt', 'mkfile file.txt'],
          answer: 1,
          explanation: 'Redirecting the empty NUL device into a filename creates a 0-byte file.',
        },
      ],
    },
    {
      id: 'win-3',
      level: 'Beginner',
      title: 'File Operations: COPY, MOVE, REN & DEL',
      duration: '10 min',
      summary: 'Duplicate, relocate, rename, and delete files and directories cleanly.',
      concept:
        'Windows provides distinct internal commands for each job: COPY duplicates files, MOVE relocates files across folders, REN renames files in place, DEL (or ERASE) deletes files, and RD /S removes folders including their contents.',
      keyTerms: [
        { term: 'REN', definition: 'Renames a file or folder without moving it to another directory.' },
        { term: 'DEL / ERASE', definition: 'Deletes one or more files directly (bypasses Recycle Bin).' },
        { term: 'RD /S', definition: 'Removes a directory and all files/subfolders inside it.' },
      ],
      code: `REM Copy welcome.txt to a backup
COPY welcome.txt backup.txt

REM Rename the backup file
REN backup.txt old-welcome.txt

REM Delete the temporary file
DEL old-welcome.txt`,
      terminalCmd: 'copy welcome.txt backup.txt',
      tip: 'Double-check before running DEL or RD /S — CMD deletes permanently without using the Recycle Bin.',
      quiz: [
        {
          question: 'Which command renames a file in Windows CMD?',
          options: ['MV', 'REN', 'NAME', 'CHANGE'],
          answer: 1,
          explanation: 'REN (or RENAME) changes a file name in place.',
        },
        {
          question: 'Which switch lets RD remove a non-empty folder?',
          options: ['/r', '/f', '/s', '/a'],
          answer: 2,
          explanation: '/S deletes the directory tree including all files and subdirectories.',
        },
      ],
    },
    {
      id: 'win-4',
      level: 'Beginner',
      title: 'Environment Variables: SET, PATH & VER',
      duration: '8 min',
      summary: 'Read Windows system variables and understand how CMD finds executable programs.',
      concept:
        'CMD expands environment variables wrapped in percent signs like %USERPROFILE% and %USERNAME%. Run SET with no arguments to list all variables, PATH to inspect where Windows searches for .exe tools, and VER to print the exact Windows build.',
      keyTerms: [
        { term: 'SET', definition: 'Displays, creates, or modifies CMD environment variables.' },
        { term: '%VAR%', definition: 'Syntax to insert an environment variable value inside a command.' },
        { term: 'PATH', definition: 'Semicolon-separated list of folders searched when running commands.' },
      ],
      code: `REM Show Windows version
VER

REM Print your user profile variable
ECHO %USERNAME%
ECHO %USERPROFILE%

REM Define a temporary session variable
SET COURSE=stdcodeway
ECHO Learning with %COURSE%`,
      terminalCmd: 'set',
      tip: 'Variables created with SET only last until you close that Command Prompt window.',
      quiz: [
        {
          question: 'How do you reference an environment variable inside CMD?',
          options: ['$VAR', '%VAR%', '{VAR}', '@VAR'],
          answer: 1,
          explanation: 'Windows CMD wraps environment variable names with percent signs (%VAR%).',
        },
        {
          question: 'What does the PATH variable store?',
          options: ['Only the desktop path', 'Folders searched for executable commands', 'Network passwords', 'Temp files'],
          answer: 1,
          explanation: 'When you type a command name, Windows searches every folder listed in PATH.',
        },
      ],
    },
    // INTERMEDIATE
    {
      id: 'win-5',
      level: 'Intermediate',
      title: 'External Utilities: XCOPY, ROBOCOPY & TREE',
      duration: '11 min',
      summary: 'Copy entire folder structures and visualize project layouts with external commands.',
      concept:
        'Unlike internal commands, external commands are standalone executables stored in C:\\Windows\\System32. XCOPY copies directory trees (/S /E), ROBOCOPY handles resilient large backups, and TREE /F prints a visual map of folders and files.',
      keyTerms: [
        { term: 'External Command', definition: 'Standalone .exe utility inside System32 (e.g. XCOPY, TREE, FINDSTR).' },
        { term: 'ROBOCOPY', definition: 'Robust File Copy tool designed for reliable directory mirroring.' },
        { term: 'TREE /F', definition: 'Draws a hierarchical diagram showing both folders and files.' },
      ],
      code: `REM Visualize your folders and files
TREE /F

REM Locate where a system command executable lives
WHERE ipconfig

REM Copy a file using XCOPY
XCOPY welcome.txt Projects\\welcome.bak /Y`,
      terminalCmd: 'tree /f',
      tip: 'Use WHERE <cmd> on Windows (equivalent to which on Linux) to find an executable path.',
      quiz: [
        {
          question: 'Where do most built-in Windows external command executables live?',
          options: ['C:\\Users', 'C:\\Windows\\System32', 'C:\\Program Files', 'C:\\Temp'],
          answer: 1,
          explanation: 'Tools like ipconfig.exe, ping.exe, and tracert.exe reside in C:\\Windows\\System32.',
        },
        {
          question: 'What does adding /F to TREE display?',
          options: ['File sizes only', 'Files inside each folder', 'Free disk space', 'File owners'],
          answer: 1,
          explanation: 'By default TREE shows only folders; /F includes the files inside them.',
        },
      ],
    },
    {
      id: 'win-6',
      level: 'Intermediate',
      title: 'Searching & Attributes: FINDSTR, FC & ATTRIB',
      duration: '10 min',
      summary: 'Search text inside logs, compare files, and inspect hidden/read-only flags.',
      concept:
        'FINDSTR is Windows’ answer to grep — search logs with /I (case-insensitive) and /N (line numbers). FC compares two files line by line, while ATTRIB inspects or toggles Read-Only (+R), Hidden (+H), and Archive (+A) attributes.',
      keyTerms: [
        { term: 'FINDSTR /I /N', definition: 'Searches files for matching text ignoring case and showing line numbers.' },
        { term: 'FC', definition: 'File Compare utility highlighting differences between two files.' },
        { term: 'ATTRIB', definition: 'Displays or modifies file attributes (R, H, S, A).' },
      ],
      code: `REM Search network.log for errors with line numbers
FINDSTR /I /N "error" Documents\\network.log

REM Check attributes of welcome.txt
ATTRIB welcome.txt

REM Compare two files
FC welcome.txt Documents\\cmd-notes.txt`,
      terminalCmd: 'findstr /i /n "error" Documents\\network.log',
      tip: 'Combine FINDSTR /S to search recursively across subfolders.',
      quiz: [
        {
          question: 'Which CMD command is the closest equivalent to Linux grep?',
          options: ['SEARCH', 'FINDSTR', 'LOCATE', 'SCAN'],
          answer: 1,
          explanation: 'FINDSTR searches text patterns inside files with flags like /I and /N.',
        },
        {
          question: 'Which command checks or changes a file’s Hidden or Read-Only flag?',
          options: ['CHMOD', 'ATTRIB', 'RIGHTS', 'FLAGS'],
          answer: 1,
          explanation: 'ATTRIB manages Windows file attributes (+R, -R, +H, -H).',
        },
      ],
    },
    {
      id: 'win-7',
      level: 'Intermediate',
      title: 'System & Process Tools: SYSTEMINFO & TASKLIST',
      duration: '11 min',
      summary: 'Audit hardware specs, inspect running programs, and stop frozen tasks.',
      concept:
        'SYSTEMINFO prints a comprehensive snapshot of OS version, RAM, uptime, and network cards. TASKLIST displays running executables with their PID and memory usage, and TASKKILL /PID <id> /F terminates unresponsive processes cleanly.',
      keyTerms: [
        { term: 'SYSTEMINFO', definition: 'Reports OS build, hostname, memory, and network card configuration.' },
        { term: 'TASKLIST', definition: 'Lists running processes, session names, PIDs, and memory usage.' },
        { term: 'TASKKILL /F', definition: 'Forcefully ends a process selected by /PID or /IM image name.' },
      ],
      code: `REM View OS and hardware overview
SYSTEMINFO

REM Inspect running processes
TASKLIST

REM Stop a simulated process by PID
TASKKILL /PID 6120 /F`,
      terminalCmd: 'systeminfo',
      tip: 'Always confirm the PID in TASKLIST before using TASKKILL /F so you do not close system services.',
      quiz: [
        {
          question: 'Which command shows running processes and PIDs in Windows CMD?',
          options: ['ps aux', 'tasklist', 'proc', 'top'],
          answer: 1,
          explanation: 'TASKLIST is the command-line counterpart to Task Manager.',
        },
        {
          question: 'What does /F mean in TASKKILL /PID 6120 /F?',
          options: ['Fast mode', 'Force terminate', 'Find process', 'Freeze process'],
          answer: 1,
          explanation: '/F forcefully terminates the target process.',
        },
      ],
    },
    // ADVANCED
    {
      id: 'win-8',
      level: 'Advanced',
      title: 'Maintenance: SFC, CHKDSK & DISKPART',
      duration: '12 min',
      summary: 'Verify system integrity, check disk health, and inspect storage layouts safely.',
      concept:
        'Windows ships powerful maintenance utilities. SFC /SCANNOW scans and repairs protected system files, CHKDSK checks NTFS filesystem health, and DISKPART inspects or partitions drives (run as Administrator in real Windows).',
      keyTerms: [
        { term: 'SFC /SCANNOW', definition: 'System File Checker that verifies and repairs corrupted OS files.' },
        { term: 'CHKDSK', definition: 'Check Disk utility scanning drive volumes for filesystem errors.' },
        { term: 'DISKPART', definition: 'Interactive command-line tool for viewing and managing disk partitions.' },
      ],
      code: `REM Verify Windows system file integrity
SFC /SCANNOW

REM Check NTFS drive health
CHKDSK

REM Inspect attached disks (read-only simulation)
DISKPART`,
      terminalCmd: 'sfc /scannow',
      tip: 'Be extremely careful with DISKPART on real machines — formatting the wrong disk erases all data!',
      quiz: [
        {
          question: 'What does SFC /SCANNOW check and repair?',
          options: ['Browser cookies', 'Protected Windows system files', 'Wi-Fi passwords', 'RAM sticks'],
          answer: 1,
          explanation: 'System File Checker validates Windows system file integrity.',
        },
        {
          question: 'Which utility checks an NTFS drive for filesystem errors?',
          options: ['CHKDSK', 'IPCONFIG', 'NETSH', 'PING'],
          answer: 0,
          explanation: 'CHKDSK scans disk structures and reports or repairs errors.',
        },
      ],
    },
    {
      id: 'win-9',
      level: 'Advanced',
      title: 'Networking Basics: IPCONFIG, PING & ARP',
      duration: '12 min',
      summary: 'Troubleshoot IP leases, flush DNS cache, and check connectivity in CMD.',
      concept:
        'IPCONFIG is the #1 Windows networking command: use /ALL for MAC addresses and DNS servers, /FLUSHDNS to clear stale DNS entries, and /RELEASE + /RENEW to refresh a DHCP lease. Combine with PING -n 4 and ARP -a to test local network reachability.',
      keyTerms: [
        { term: 'IPCONFIG /ALL', definition: 'Displays detailed IPv4/IPv6, MAC address, DHCP, and DNS server info.' },
        { term: 'IPCONFIG /FLUSHDNS', definition: 'Clears the local DNS resolver cache to fix stale website lookups.' },
        { term: 'PING -n N', definition: 'Sends N echo requests to test connectivity and latency.' },
      ],
      code: `REM Full adapter & DNS details
IPCONFIG /ALL

REM Clear cached DNS entries
IPCONFIG /FLUSHDNS

REM Send 3 ping requests
PING -n 3 google.com

REM Inspect local IP-to-MAC table
ARP -a`,
      terminalCmd: 'ipconfig /all',
      tip: 'If a site moved servers and still will not load, IPCONFIG /FLUSHDNS is often the quickest fix!',
      quiz: [
        {
          question: 'Which IPCONFIG switch displays MAC addresses and DNS servers?',
          options: ['/full', '/all', '/info', '/dns'],
          answer: 1,
          explanation: 'IPCONFIG /ALL prints complete configuration details for every adapter.',
        },
        {
          question: 'Which flag sets the packet count for PING in Windows CMD?',
          options: ['-c', '-n', '/count', '-p'],
          answer: 1,
          explanation: 'Windows PING uses -n (number of echo requests).',
        },
      ],
    },
    {
      id: 'win-10',
      level: 'Advanced',
      title: 'Diagnostics: TRACERT, NSLOOKUP, NETSH & NETSTAT',
      duration: '13 min',
      summary: 'Trace routes, verify DNS records, inspect Wi-Fi profiles, and audit active ports.',
      concept:
        'When a connection breaks, isolate the layer step by step: NSLOOKUP confirms DNS resolution, TRACERT reveals which router hop drops packets, NETSTAT -ano shows open ports with owning PIDs, and NETSH manages interfaces, firewall profiles, and saved Wi-Fi networks.',
      keyTerms: [
        { term: 'TRACERT', definition: 'Traces every network hop and latency on the way to a destination.' },
        { term: 'NSLOOKUP', definition: 'Queries a DNS server to resolve a domain name into an IP address.' },
        { term: 'NETSH', definition: 'Network shell for inspecting Wi-Fi profiles, adapters, and firewall state.' },
      ],
      code: `REM Query DNS for a hostname
NSLOOKUP example.com

REM Trace every router hop
TRACERT example.com

REM List saved Wi-Fi profiles
NETSH wlan show profiles

REM View active TCP connections and PIDs
NETSTAT -ano`,
      terminalCmd: 'tracert example.com',
      tip: 'Pair a PID from NETSTAT -ano with TASKLIST to discover which app owns an open port.',
      quiz: [
        {
          question: 'Which command traces each router hop to a destination in Windows?',
          options: ['traceroute', 'tracert', 'iproute', 'pathfind'],
          answer: 1,
          explanation: 'Windows names this utility TRACERT (Linux uses traceroute).',
        },
        {
          question: 'Which NETSH command lists saved Wi-Fi network profiles?',
          options: ['netsh wifi list', 'netsh wlan show profiles', 'netsh ipconfig all', 'netsh dns show'],
          answer: 1,
          explanation: 'netsh wlan show profiles enumerates wireless profiles saved on the PC.',
        },
      ],
    },
  ],
};
