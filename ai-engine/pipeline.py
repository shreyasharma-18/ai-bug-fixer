import os
import subprocess
import json
from .ai_bug_detection import BugDetector
from .fix_generation import FixGenerator

class ScanPipeline:
    def __init__(self, workspace_dir="/tmp/fixer-ai-repos"):
        self.workspace_dir = workspace_dir
        self.detector = BugDetector()
        self.fixer = FixGenerator()
        if not os.path.exists(self.workspace_dir):
            os.makedirs(self.workspace_dir)

    def run(self, repo_url, scan_id):
        print(f"Starting pipeline for {repo_url} (Scan ID: {scan_id})")
        
        # 1. Clone
        repo_path = self.clone_repo(repo_url, scan_id)
        
        # 2. Parse & Static Analysis
        # (Simplified for now)
        files = self.get_files_to_scan(repo_path)
        
        # 3. AI Bug Detection
        findings = []
        for file in files:
            file_findings = self.detector.analyze_file(file)
            findings.extend(file_findings)
            
        # 4. Fix Generation
        for finding in findings:
            if finding['severity'] in ['high', 'critical']:
                fix = self.fixer.generate_fix(finding)
                finding['suggested_fix'] = fix
                
        # 5. Report Results (to backend/DB)
        self.report_results(scan_id, findings)
        
        return findings

    def clone_repo(self, repo_url, scan_id):
        dest = os.path.join(self.workspace_dir, scan_id)
        subprocess.run(["git", "clone", repo_url, dest], check=True)
        return dest

    def get_files_to_scan(self, repo_path):
        scan_files = []
        for root, _, files in os.walk(repo_path):
            for file in files:
                if file.endswith(('.js', '.py', '.ts', '.go')):
                    scan_files.append(os.path.join(root, file))
        return scan_files

    def report_results(self, scan_id, findings):
        # Implementation to send data back to Node.js API
        print(f"Scan {scan_id} complete. Found {len(findings)} issues.")
