export const LINUX_TRACK = {
  id: 'linux',
  name: 'Linux Commands',
  shortCode: 'Sh',
  tagline: 'Navigate shells, permissions, packages, and networking like a pro.',
  description:
    'Master essential Bash commands from ls and cd to grep pipelines, chmod permissions, apt package management, process monitoring, and networking tools like ip, ping, netstat, curl, and ssh.',
  level: 'Beginner → Advanced',
  duration: '8 hrs',
  accent: 'teal',
  badgeBg: 'bg-teal-600 text-white',
  softBg: 'bg-teal-500/10 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300',
  ringColor: 'group-hover:border-teal-500/50',
  barColor: 'bg-teal-500',
  iconBg: 'from-teal-500 to-emerald-600',
  lessons: [
    // BEGINNER
    {
      id: 'lnx-1',
      level: 'Beginner',
      title: 'Navigating with pwd, ls & cd',
      duration: '8 min',
      summary: 'Find where you are, inspect directories, and move around the Linux filesystem.',
      concept:
        'Everything in Linux lives under the root directory /. Start every session with pwd (print working directory), list contents with ls (add -la for hidden dotfiles and detailed permissions), and change folders with cd. Use ~ for your home folder and .. to go up one level.',
      keyTerms: [
        { term: 'pwd', definition: 'Prints the full absolute path of your current directory.' },
        { term: 'ls -la', definition: 'Lists all entries (including hidden .files) in long detail format.' },
        { term: '~ and ..', definition: 'Shortcuts for your home directory and the parent directory.' },
      ],
      code: `# Check current directory
pwd

# List all files including hidden ones with details
ls -la

# Jump into projects, then go back up
cd projects
ls
cd ..`,
      terminalCmd: 'ls -la',
      tip: 'Bash is case-sensitive — Documents and documents are two different folders!',
      quiz: [
        {
          question: 'Which command displays your current absolute directory path?',
          options: ['dir', 'pwd', 'where', 'path'],
          answer: 1,
          explanation: 'pwd stands for "print working directory".',
        },
        {
          question: 'What does the -a flag add to ls?',
          options: ['Alphabetical sort', 'All files including hidden dotfiles', 'Archive mode', 'Auto-color'],
          answer: 1,
          explanation: 'Files starting with a dot (like .bashrc) are hidden unless you pass -a.',
        },
      ],
    },
    {
      id: 'lnx-2',
      level: 'Beginner',
      title: 'Creating Files & Folders',
      duration: '9 min',
      summary: 'Build project directories with mkdir and create empty files with touch.',
      concept:
        'Use mkdir to create folders (add -p to create nested parent folders in one step) and touch to create empty files. Combine echo with > to overwrite a file or >> to append lines without opening an editor.',
      keyTerms: [
        { term: 'mkdir -p', definition: 'Creates a folder and any missing parent directories automatically.' },
        { term: 'touch', definition: 'Creates a new empty file or updates an existing file timestamp.' },
        { term: '> and >>', definition: 'Output redirection operators: > overwrites, >> appends.' },
      ],
      code: `# Create nested folders in one command
mkdir -p lab/scripts

# Create an empty file and write content into it
touch lab/notes.txt
echo "First Linux note" > lab/notes.txt
echo "Second line appended" >> lab/notes.txt
cat lab/notes.txt`,
      terminalCmd: 'mkdir -p lab/scripts',
      tip: 'Never use spaces around filenames without wrapping them in quotes like "my notes.txt".',
      quiz: [
        {
          question: 'Which flag lets mkdir create missing parent folders automatically?',
          options: ['-r', '-p', '-f', '-a'],
          answer: 1,
          explanation: 'mkdir -p builds the full directory path without failing if parents do not exist.',
        },
        {
          question: 'What is the difference between > and >> ?',
          options: ['> appends, >> deletes', '> overwrites, >> appends', 'Both overwrite', '> reads, >> writes'],
          answer: 1,
          explanation: 'A single > replaces the file content, while >> adds new lines to the end.',
        },
      ],
    },
    {
      id: 'lnx-3',
      level: 'Beginner',
      title: 'Copying, Moving & Deleting',
      duration: '10 min',
      summary: 'Manage files safely using cp, mv, rm, and rmdir.',
      concept:
        'Use cp to copy files (add -r for directories), mv to move OR rename files, rmdir to delete empty folders, and rm to remove files. Deleting with rm bypasses the recycle bin, so always double-check your path before adding -r or -f.',
      keyTerms: [
        { term: 'cp -r', definition: 'Copies a folder recursively along with everything inside it.' },
        { term: 'mv', definition: 'Moves a file to another folder or renames it in place.' },
        { term: 'rm -rf', definition: 'Forcefully and recursively removes folders (use with extreme care!).' },
      ],
      code: `# Copy a file to a backup
cp welcome.txt welcome.bak

# Rename the backup using mv
mv welcome.bak greeting.txt

# Remove the file when done
rm greeting.txt

# Copy a whole directory recursively
cp -r projects projects-backup`,
      terminalCmd: 'cp welcome.txt welcome.bak',
      tip: 'Test dangerous rm patterns with ls first so you see exactly which files match.',
      quiz: [
        {
          question: 'Which command is used to rename a file in Linux?',
          options: ['ren', 'rename-file', 'mv', 'cp'],
          answer: 2,
          explanation: 'mv moves a file to a new path — moving it to a new name in the same folder renames it.',
        },
        {
          question: 'Which flag is required to copy a directory with cp?',
          options: ['-d', '-r', '-f', '-a'],
          answer: 1,
          explanation: 'The -r (recursive) flag tells cp to copy the folder and all nested contents.',
        },
      ],
    },
    {
      id: 'lnx-4',
      level: 'Beginner',
      title: 'Viewing Files: cat, head, tail & wc',
      duration: '8 min',
      summary: 'Inspect text files and logs cleanly without leaving the terminal.',
      concept:
        'Use cat for short files (add -n for line numbers). For large logs, head -n 5 shows the top lines and tail -n 5 shows the newest lines at the bottom. wc counts lines (-l), words (-w), and bytes (-c).',
      keyTerms: [
        { term: 'cat -n', definition: 'Displays the entire file with numbered lines.' },
        { term: 'head / tail', definition: 'Prints the first or last N lines of a file.' },
        { term: 'wc -l', definition: 'Counts the exact number of lines in a file or piped output.' },
      ],
      code: `# Show numbered lines of a file
cat -n documents/server.log

# Inspect top 3 and bottom 2 lines
head -n 3 documents/server.log
tail -n 2 documents/server.log

# Count lines, words, and bytes
wc -l documents/server.log`,
      terminalCmd: 'cat -n documents/server.log',
      tip: 'On a live server, tail -f lets you watch new log lines arrive in real time.',
      quiz: [
        {
          question: 'Which command shows only the last lines of a log file?',
          options: ['end', 'head', 'tail', 'bottom'],
          answer: 2,
          explanation: 'tail prints the end (default last 10 lines) of a file.',
        },
        {
          question: 'What does wc -l report?',
          options: ['Line length', 'Line count', 'Last word', 'Letter count'],
          answer: 1,
          explanation: 'wc -l prints the total number of newline-separated lines.',
        },
      ],
    },
    // INTERMEDIATE
    {
      id: 'lnx-5',
      level: 'Intermediate',
      title: 'Text Processing, grep & Pipes',
      duration: '12 min',
      summary: 'Chain small tools together with | to filter logs and search files fast.',
      concept:
        'The Unix philosophy connects focused commands with the pipe operator |. Output from the left command becomes input to the right. Combine cat or ls with grep (-i case-insensitive, -n line numbers) and wc -l to answer questions in a single line.',
      keyTerms: [
        { term: 'Pipe (|)', definition: 'Passes stdout of one command directly as stdin of the next command.' },
        { term: 'grep -in', definition: 'Searches text case-insensitively and prints matching line numbers.' },
        { term: 'find', definition: 'Locates files and directories by name pattern or type.' },
      ],
      code: `# Find ERROR lines inside server.log
grep -in "error" documents/server.log

# Pipe file content through grep and count matches
cat documents/server.log | grep "INFO" | wc -l

# Find all Python files in your workspace
find . -name "*.py"`,
      terminalCmd: 'grep -in "error" documents/server.log',
      tip: 'Use grep -r "keyword" . to recursively search across every file in a folder.',
      quiz: [
        {
          question: 'What does the pipe symbol (|) do in Bash?',
          options: ['Runs two commands only on error', 'Sends output of left command into input of right command', 'Deletes output', 'Compares two files'],
          answer: 1,
          explanation: 'Pipes connect stdout of the first command directly into stdin of the second.',
        },
        {
          question: 'Which grep flag ignores uppercase/lowercase differences?',
          options: ['-c', '-n', '-i', '-v'],
          answer: 2,
          explanation: 'grep -i performs a case-insensitive search.',
        },
      ],
    },
    {
      id: 'lnx-6',
      level: 'Intermediate',
      title: 'Permissions & Ownership (chmod & chown)',
      duration: '13 min',
      summary: 'Control who can read, write, and execute every file using rwx and octal codes.',
      concept:
        'Every file has three permission groups: owner (u), group (g), and others (o). Each has read (r=4), write (w=2), and execute (x=1). Add them up for octal codes: 755 means owner rwx, group/others r-x; 644 means owner rw-, everyone else r--.',
      keyTerms: [
        { term: 'chmod', definition: 'Changes file permissions using octal (755) or symbolic (+x) mode.' },
        { term: 'chown', definition: 'Changes the owner and optional group of a file or folder.' },
        { term: 'rwx (4-2-1)', definition: 'Read (4) + Write (2) + Execute (1) bits combined per user group.' },
      ],
      code: `# Inspect current permissions
ls -l projects/deploy.sh

# Make a shell script executable
chmod +x projects/deploy.sh

# Or set exact octal permissions (rwxr-xr-x)
chmod 755 projects/deploy.sh
ls -l projects/deploy.sh`,
      terminalCmd: 'chmod +x projects/deploy.sh',
      tip: 'Use 644 for normal text/config files and 755 for scripts and directories.',
      quiz: [
        {
          question: 'What octal digit represents read + write + execute (rwx)?',
          options: ['5', '6', '7', '9'],
          answer: 2,
          explanation: 'r(4) + w(2) + x(1) = 7.',
        },
        {
          question: 'Which command makes script.sh runnable as a program?',
          options: ['chown +x script.sh', 'chmod +x script.sh', 'ls -x script.sh', 'touch -x script.sh'],
          answer: 1,
          explanation: 'chmod +x adds the execute permission bit.',
        },
      ],
    },
    {
      id: 'lnx-7',
      level: 'Intermediate',
      title: 'Packages with apt & sudo',
      duration: '10 min',
      summary: 'Update indexes, search repositories, and install software safely.',
      concept:
        'On Debian/Ubuntu systems, apt manages software packages cleanly from trusted repositories. Because installing software modifies system folders, prefix commands with sudo (superuser do). Always run apt update before installing new packages.',
      keyTerms: [
        { term: 'sudo', definition: 'Runs a single command with administrator (root) privileges.' },
        { term: 'apt update', definition: 'Refreshes the local list of available package versions.' },
        { term: 'apt install', definition: 'Downloads, unpacks, and configures a software package.' },
      ],
      code: `# Refresh package lists first
sudo apt update

# Search for a package
apt search tree

# Install a new tool
sudo apt install tree

# Check installed packages
apt list`,
      terminalCmd: 'sudo apt update',
      tip: 'Use apt update to refresh the catalog; apt upgrade actually installs newer versions.',
      quiz: [
        {
          question: 'Why do you run sudo before apt install?',
          options: ['To speed up Wi-Fi', 'Because installing system packages needs root privileges', 'To save disk space', 'To skip verification'],
          answer: 1,
          explanation: 'System directories like /usr/bin are protected and require elevated privileges.',
        },
        {
          question: 'What does sudo apt update do?',
          options: ['Upgrades the kernel', 'Refreshes package index lists', 'Removes old apps', 'Reboots Linux'],
          answer: 1,
          explanation: 'apt update fetches the latest package metadata from configured repositories.',
        },
      ],
    },
    // ADVANCED
    {
      id: 'lnx-8',
      level: 'Advanced',
      title: 'Processes & System Info',
      duration: '11 min',
      summary: 'Monitor CPU, memory, disk usage, and active processes.',
      concept:
        'Check system health with uname -a (kernel/OS), df -h (human-readable disk space), and free -h (RAM usage). Inspect running programs with ps aux or top, and stop unresponsive processes cleanly with kill <PID> (or kill -9 <PID> to force-stop).',
      keyTerms: [
        { term: 'ps aux', definition: 'Lists all running processes with user, PID, CPU, and memory usage.' },
        { term: 'df -h / free -h', definition: 'Shows disk and RAM usage in readable units (MiB/GiB).' },
        { term: 'kill -9 PID', definition: 'Sends SIGKILL to immediately terminate a stuck process.' },
      ],
      code: `# OS and kernel details
uname -a

# Disk and memory usage (human readable)
df -h
free -h

# Snapshot of active processes
ps aux`,
      terminalCmd: 'ps aux',
      tip: 'Always try normal kill <PID> (SIGTERM) before resorting to kill -9 (SIGKILL).',
      quiz: [
        {
          question: 'Which flag makes df and free show sizes in MB/GB instead of raw bytes?',
          options: ['-s', '-h', '-m', '-r'],
          answer: 1,
          explanation: '-h stands for human-readable output.',
        },
        {
          question: 'Which command lists a snapshot of all running processes?',
          options: ['ls -p', 'ps aux', 'df -a', 'whoami'],
          answer: 1,
          explanation: 'ps aux prints processes across all users with resource stats.',
        },
      ],
    },
    {
      id: 'lnx-9',
      level: 'Advanced',
      title: 'Networking: ip, ifconfig, ping & netstat',
      duration: '13 min',
      summary: 'Inspect IP addresses, test reachability, and verify open listening ports.',
      concept:
        'Modern Linux uses ip addr (replacing legacy ifconfig) to inspect network interfaces and ip route for your default gateway. Use ping -c 4 host to verify connectivity, and netstat -tuln to see which TCP/UDP ports are listening.',
      keyTerms: [
        { term: 'ip addr', definition: 'Displays network interfaces, MAC addresses, and assigned IPv4/IPv6 IPs.' },
        { term: 'ping -c N', definition: 'Sends exactly N ICMP packets to measure latency and packet loss.' },
        { term: 'netstat -tuln', definition: 'Lists listening TCP (-t) and UDP (-u) ports numerically (-n).' },
      ],
      code: `# Check IP address & routing table
ip addr
ip route

# Send 3 ping packets (Linux requires -c to stop!)
ping -c 3 google.com

# Check listening ports
netstat -tuln`,
      terminalCmd: 'ip addr',
      tip: 'Unlike Windows, Linux ping runs forever unless you pass -c <count> or press Ctrl+C.',
      quiz: [
        {
          question: 'Which flag limits ping to 4 packets in Linux?',
          options: ['-n 4', '-c 4', '/c 4', '-p 4'],
          answer: 1,
          explanation: 'Linux ping uses -c (count); Windows CMD uses -n.',
        },
        {
          question: 'Which command is the modern replacement for ifconfig?',
          options: ['ip addr', 'ipconfig', 'netsh', 'ifconfig2'],
          answer: 0,
          explanation: 'The iproute2 suite (ip addr / ip route) replaces legacy ifconfig on modern Linux.',
        },
      ],
    },
    {
      id: 'lnx-10',
      level: 'Advanced',
      title: 'Remote & Web Tools: curl, ssh & traceroute',
      duration: '12 min',
      summary: 'Test HTTP endpoints, trace network hops, and connect securely to remote servers.',
      concept:
        'Use curl to fetch web pages or API responses straight from Bash (add -I to inspect only HTTP headers). Use ssh user@host to open an encrypted remote shell, and traceroute / nslookup / dig to diagnose DNS and routing delays.',
      keyTerms: [
        { term: 'curl -I', definition: 'Performs a HEAD request to inspect HTTP status and response headers.' },
        { term: 'ssh', definition: 'Secure Shell client for encrypted remote login over port 22.' },
        { term: 'traceroute', definition: 'Maps each router hop packets take to reach a destination.' },
      ],
      code: `# Inspect HTTP response headers
curl -I https://example.com

# Check DNS lookup and route hops
nslookup example.com
traceroute example.com

# Connect to a remote server securely
ssh student@192.168.1.42`,
      terminalCmd: 'curl -I https://example.com',
      tip: 'Never expose SSH with weak passwords — prefer SSH key pairs for real servers.',
      quiz: [
        {
          question: 'What does curl -I return?',
          options: ['Only HTML body', 'HTTP response headers only', 'System IP address', 'SSH fingerprint'],
          answer: 1,
          explanation: '-I sends a HEAD request and prints just the HTTP headers and status code.',
        },
        {
          question: 'Which port does SSH use by default?',
          options: ['21', '22', '80', '443'],
          answer: 1,
          explanation: 'SSH listens on TCP port 22 by default.',
        },
      ],
    },
  ],
};
