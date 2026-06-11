// SentinelAI - Realistic Seed Data Engine

export const DEMO_USER = {
  email: 'admin@sentinelai.com',
  password: 'Admin123',
  name: 'Alex Morgan',
  role: 'Security Analyst',
  avatar: 'AM'
};

export const REGIONS = ['us-east-1', 'us-west-2', 'eu-west-1', 'ap-southeast-1', 'ap-northeast-1', 'eu-central-1'];
export const USERS = [
  'svc-account-k8s', 'admin@corp.com', 'dev-pipeline-bot', 'john.smith@corp.com',
  'sarah.chen@corp.com', 'api-gateway-svc', 'data-export-bot', 'root-account',
  'terraform-svc', 'mike.torres@corp.com', 'lambda-execution-role', 'ci-cd-runner'
];
export const ENDPOINTS = [
  '/api/v1/users', '/api/v2/data/export', '/admin/settings', '/api/v1/auth/token',
  '/api/v2/resources/list', '/api/v1/billing', '/admin/users/delete', '/api/v2/logs',
  '/api/v1/keys/rotate', '/api/v2/buckets/read', '/api/v1/iam/policies', '/api/v2/compute'
];
export const THREAT_TYPES = [
  'API Abuse', 'Credential Theft', 'Privilege Escalation', 'Data Exfiltration',
  'Bot Activity', 'Insider Threat', 'Suspicious Authentication', 'Anomalous Access'
];
export const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];
export const METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];
export const STATUS_CODES = [200, 200, 200, 201, 400, 401, 403, 404, 429, 500];

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function randItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60000);
}

// Generate 1000 API logs
export function generateApiLogs() {
  const logs = [];
  const base = new Date('2026-05-01T00:00:00Z');
  for (let i = 0; i < 1000; i++) {
    const ts = addMinutes(base, i * 90 + randInt(-30, 30));
    logs.push({
      id: `log-${i + 1}`,
      timestamp: ts.toISOString(),
      user: randItem(USERS),
      endpoint: randItem(ENDPOINTS),
      method: randItem(METHODS),
      region: randItem(REGIONS),
      responseCode: randItem(STATUS_CODES),
      latency: randInt(12, 2400),
      bytesTransferred: randInt(512, 524288),
      ipAddress: `${randInt(1, 254)}.${randInt(1, 254)}.${randInt(1, 254)}.${randInt(1, 254)}`,
      userAgent: randInt(0, 1) ? 'Mozilla/5.0' : 'python-requests/2.28.0',
      suspicious: randInt(0, 9) < 2
    });
  }
  return logs;
}

// Generate 200 security events
export function generateSecurityEvents() {
  const events = [];
  const base = new Date('2026-05-01T00:00:00Z');
  for (let i = 0; i < 200; i++) {
    const ts = addMinutes(base, i * 210 + randInt(-60, 60));
    const severity = randItem(SEVERITIES);
    events.push({
      id: `evt-${i + 1}`,
      timestamp: ts.toISOString(),
      type: randItem(THREAT_TYPES),
      severity,
      source: randItem(USERS),
      target: randItem(ENDPOINTS),
      region: randItem(REGIONS),
      description: generateEventDescription(randItem(THREAT_TYPES), randItem(USERS)),
      riskScore: severity === 'Critical' ? randInt(85, 100) : severity === 'High' ? randInt(65, 84) : severity === 'Medium' ? randInt(40, 64) : randInt(10, 39),
      ipAddress: `${randInt(1, 254)}.${randInt(1, 254)}.${randInt(1, 254)}.${randInt(1, 254)}`
    });
  }
  return events;
}

function generateEventDescription(type, user) {
  const descriptions = {
    'API Abuse': `Excessive API calls detected from ${user}. Rate limit exceeded by 340%.`,
    'Credential Theft': `Multiple failed authentication attempts detected for ${user}. Possible brute-force attack.`,
    'Privilege Escalation': `User ${user} attempted to assume admin role without authorization.`,
    'Data Exfiltration': `Large volume data transfer detected from ${user} to external endpoint.`,
    'Bot Activity': `Automated bot traffic detected — uniform request intervals, non-human UA string.`,
    'Insider Threat': `${user} accessed sensitive resources outside of normal working hours.`,
    'Suspicious Authentication': `Login from new geographic location detected for ${user}.`,
    'Anomalous Access': `Unusual access pattern detected — ${user} accessed 47 resources in 3 minutes.`
  };
  return descriptions[type] || `Security anomaly detected for ${user}.`;
}

// Generate 50+ alerts
export function generateAlerts() {
  const alerts = [];
  const base = new Date('2026-05-15T00:00:00Z');
  const statuses = ['Open', 'Investigating', 'Resolved', 'Escalated'];
  for (let i = 0; i < 60; i++) {
    const ts = addMinutes(base, i * 360 + randInt(-120, 120));
    const severity = randItem(SEVERITIES);
    const type = randItem(THREAT_TYPES);
    alerts.push({
      id: `alert-${String(i + 1).padStart(4, '0')}`,
      timestamp: ts.toISOString(),
      threatType: type,
      severity,
      source: randItem(USERS),
      region: randItem(REGIONS),
      status: i < 15 ? 'Open' : i < 30 ? 'Investigating' : i < 50 ? 'Resolved' : 'Escalated',
      description: generateEventDescription(type, randItem(USERS)),
      riskScore: severity === 'Critical' ? randInt(85, 100) : severity === 'High' ? randInt(65, 84) : severity === 'Medium' ? randInt(40, 64) : randInt(10, 39),
      affectedAsset: `asset-${randInt(1, 100)}`,
      notes: '',
      resolution: '',
      investigator: i % 3 === 0 ? 'Alex Morgan' : i % 3 === 1 ? 'Sarah Chen' : null
    });
  }
  return alerts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

// Generate 100+ assets
export function generateAssets() {
  const assets = [];
  const types = ['Virtual Machine', 'Container', 'Database', 'Storage Bucket', 'API Gateway', 'Identity Service'];
  const owners = ['Platform Team', 'DevOps', 'Data Engineering', 'Security Team', 'Backend Team', 'Infrastructure'];
  const statuses = ['Healthy', 'Warning', 'Critical', 'Offline'];
  const names = {
    'Virtual Machine': ['prod-web-01', 'prod-web-02', 'prod-app-01', 'dev-worker-01', 'staging-vm-01'],
    'Container': ['k8s-api-pod', 'redis-cache', 'nginx-lb', 'auth-service', 'payment-svc'],
    'Database': ['prod-postgres-01', 'analytics-db', 'user-db-replica', 'audit-db', 'cache-cluster'],
    'Storage Bucket': ['prod-logs-bucket', 'backup-archive', 'media-assets', 'terraform-state', 'audit-logs'],
    'API Gateway': ['external-api-gw', 'internal-api-gw', 'partner-api', 'mobile-api', 'admin-api'],
    'Identity Service': ['corp-sso', 'oauth-provider', 'ldap-sync', 'mfa-service', 'service-accounts']
  };
  let id = 1;
  for (const type of types) {
    const typeNames = names[type];
    for (let j = 0; j < 17; j++) {
      const status = randItem(statuses.concat(['Healthy', 'Healthy', 'Healthy']));
      const base = new Date('2026-06-03T10:00:00Z');
      assets.push({
        id: `asset-${id++}`,
        name: j < typeNames.length ? typeNames[j] : `${type.toLowerCase().replace(/ /g, '-')}-${j + 1}`,
        type,
        owner: randItem(owners),
        riskScore: status === 'Critical' ? randInt(75, 100) : status === 'Warning' ? randInt(45, 74) : status === 'Offline' ? randInt(0, 30) : randInt(0, 44),
        status,
        lastActivity: new Date(base.getTime() - randInt(0, 86400000)).toISOString(),
        region: randItem(REGIONS),
        tags: [randItem(['production', 'staging', 'development']), randItem(['critical', 'standard', 'monitored'])],
        openAlerts: status === 'Critical' ? randInt(2, 8) : status === 'Warning' ? randInt(1, 3) : 0
      });
    }
  }
  return assets;
}

// Dashboard stats
export function getDashboardStats(alerts, assets, apiLogs) {
  return {
    totalApiCalls: 847293,
    threatsDetected: alerts.filter(a => a.status !== 'Resolved').length,
    activeInvestigations: alerts.filter(a => a.status === 'Investigating').length,
    assetsMonitored: assets.length,
    highRiskEvents: alerts.filter(a => a.severity === 'Critical' || a.severity === 'High').length,
    securityScore: 73
  };
}

// Chart data generators
export function getThreatTrendData() {
  const data = [];
  const base = new Date('2026-05-01');
  for (let i = 0; i < 30; i++) {
    const d = new Date(base);
    d.setDate(d.getDate() + i);
    data.push({
      date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      critical: randInt(0, 5),
      high: randInt(2, 12),
      medium: randInt(5, 20),
      low: randInt(8, 30)
    });
  }
  return data;
}

export function getApiUsageTrendData() {
  const data = [];
  const base = new Date('2026-05-25');
  for (let i = 0; i < 7; i++) {
    const d = new Date(base);
    d.setDate(d.getDate() + i);
    data.push({
      date: d.toLocaleDateString('en-US', { weekday: 'short' }),
      normal: randInt(8000, 18000),
      suspicious: randInt(200, 1500),
      blocked: randInt(50, 600)
    });
  }
  return data;
}

export function getAttackSourceData() {
  return [
    { name: 'External IPs', value: 42, fill: '#DC2626' },
    { name: 'Compromised Accounts', value: 28, fill: '#F59E0B' },
    { name: 'Service Accounts', value: 18, fill: '#2563EB' },
    { name: 'Insider Activity', value: 12, fill: '#7C3AED' }
  ];
}

export function getThreatCategoryData() {
  return [
    { name: 'API Abuse', count: 38, pct: 32 },
    { name: 'Credential Theft', count: 24, pct: 20 },
    { name: 'Privilege Escalation', count: 18, pct: 15 },
    { name: 'Data Exfiltration', count: 15, pct: 13 },
    { name: 'Bot Activity', count: 13, pct: 11 },
    { name: 'Insider Threat', count: 10, pct: 9 }
  ];
}

// AI Threat Hunt Engine
export function runThreatHunt(logs, events) {
  const findings = [
    {
      id: 'hunt-001',
      category: 'Suspicious IAM Activity',
      severity: 'High',
      confidence: 94,
      description: 'svc-account-k8s assumed AdministratorAccess role 17 times in 4 hours — 12x above baseline.',
      indicators: ['Unusual role assumption frequency', 'Off-hours activity', 'Cross-account access'],
      affectedResources: ['arn:aws:iam::123456789:role/AdminRole', 'svc-account-k8s'],
      recommendation: 'Revoke role assumption permissions and investigate service account usage.'
    },
    {
      id: 'hunt-002',
      category: 'Privilege Escalation Attempt',
      severity: 'Critical',
      confidence: 97,
      description: 'dev-pipeline-bot attempted to modify IAM policies to grant itself S3:* and EC2:* permissions.',
      indicators: ['Policy modification attempt', 'Self-privilege-grant', 'Denied by SCP'],
      affectedResources: ['dev-pipeline-bot', 'prod-logs-bucket', 'prod-web-01'],
      recommendation: 'Immediately disable dev-pipeline-bot and audit recent CI/CD pipeline runs.'
    },
    {
      id: 'hunt-003',
      category: 'Unusual API Access',
      severity: 'High',
      confidence: 88,
      description: '429 API calls to /api/v2/data/export in 6 minutes from IP 192.168.47.23 — automated extraction pattern.',
      indicators: ['Rate limit violation (340%)', 'Uniform request intervals', 'Large payload responses'],
      affectedResources: ['/api/v2/data/export', 'data-export-bot'],
      recommendation: 'Block IP 192.168.47.23, rotate API tokens for data-export-bot.'
    },
    {
      id: 'hunt-004',
      category: 'Credential Abuse',
      severity: 'Critical',
      confidence: 91,
      description: 'root-account authenticated from 3 different countries within 45 minutes (US, RU, CN). Impossible travel detected.',
      indicators: ['Geographic impossibility', 'Root account usage', 'Multiple concurrent sessions'],
      affectedResources: ['root-account', 'All production resources'],
      recommendation: 'Force logout all sessions, enable MFA, rotate root credentials immediately.'
    },
    {
      id: 'hunt-005',
      category: 'Token Misuse',
      severity: 'Medium',
      confidence: 79,
      description: 'Expired JWT token being replayed against /api/v1/auth/token endpoint — 23 attempts over 2 hours.',
      indicators: ['Token expiry bypass attempt', 'Repeated 401 responses', 'Same token fingerprint'],
      affectedResources: ['/api/v1/auth/token', 'john.smith@corp.com'],
      recommendation: 'Invalidate token, investigate john.smith@corp.com account for compromise.'
    },
    {
      id: 'hunt-006',
      category: 'Geographic Anomaly',
      severity: 'Medium',
      confidence: 82,
      description: 'sarah.chen@corp.com logged in from Bucharest, Romania — first access from this region in 14 months.',
      indicators: ['New geographic location', 'Off-hours access (2:34 AM local time)', 'Sensitive data access'],
      affectedResources: ['sarah.chen@corp.com', 'analytics-db'],
      recommendation: 'Verify with user, apply conditional access policy for foreign logins.'
    }
  ];
  return findings;
}

// API Abuse Analysis
export function analyzeApiAbuse(logs) {
  return {
    overallAbuseScore: 74,
    riskScore: 81,
    threatLevel: 'High',
    totalRequests: 847293,
    suspiciousRequests: 12847,
    blockedRequests: 3291,
    breakdown: [
      { category: 'Request Frequency Anomaly', score: 82, count: 4291, trend: 'up' },
      { category: 'Token Misuse', score: 71, count: 2847, trend: 'up' },
      { category: 'Rate Limit Violations', score: 68, count: 1923, trend: 'stable' },
      { category: 'Credential Stuffing', score: 85, count: 891, trend: 'up' },
      { category: 'Bot Traffic', score: 63, count: 2104, trend: 'down' },
      { category: 'Failed Auth Attempts', score: 77, count: 791, trend: 'up' }
    ],
    topAbusiveIPs: [
      { ip: '185.220.101.47', requests: 4291, country: 'Russia', blocked: true },
      { ip: '198.54.117.200', requests: 2847, country: 'Netherlands', blocked: false },
      { ip: '45.141.215.35', requests: 1923, country: 'Germany', blocked: true },
      { ip: '193.32.162.88', requests: 891, country: 'Ukraine', blocked: false },
      { ip: '91.108.4.200', requests: 791, country: 'Seychelles', blocked: true }
    ],
    endpointAbuse: [
      { endpoint: '/api/v1/auth/token', abuseCalls: 3891, totalCalls: 8200 },
      { endpoint: '/api/v2/data/export', abuseCalls: 2847, totalCalls: 4100 },
      { endpoint: '/admin/settings', abuseCalls: 1923, totalCalls: 2800 },
      { endpoint: '/api/v1/users', abuseCalls: 1204, totalCalls: 15000 }
    ]
  };
}

// AI Security Recommendations
export function generateAiRecommendations(alerts, assets) {
  return [
    {
      id: 'rec-001',
      priority: 'Critical',
      category: 'Authentication',
      title: 'Enable MFA for All Privileged Accounts',
      description: '3 admin accounts detected without MFA enabled. Critical threat vectors remain open.',
      impact: 'Reduces account takeover risk by 99.9%',
      effort: 'Low',
      affectedResources: ['root-account', 'admin@corp.com', 'terraform-svc'],
      steps: ['Enable MFA in IAM settings', 'Enforce MFA via SCP', 'Set 30-day grace period for non-admin users']
    },
    {
      id: 'rec-002',
      priority: 'Critical',
      category: 'API Security',
      title: 'Rotate Compromised API Keys',
      description: '2 API keys showing signs of misuse — rate limit violations and off-hours access patterns.',
      impact: 'Eliminates active threat vector for data exfiltration',
      effort: 'Low',
      affectedResources: ['data-export-bot', 'api-gateway-svc'],
      steps: ['Revoke current API keys', 'Generate new keys with reduced scope', 'Implement key rotation policy (90 days)']
    },
    {
      id: 'rec-003',
      priority: 'High',
      category: 'IAM',
      title: 'Apply Least Privilege to Service Accounts',
      description: '7 service accounts have wildcard (*) permissions exceeding operational requirements.',
      impact: 'Reduces blast radius of any account compromise by ~78%',
      effort: 'Medium',
      affectedResources: ['svc-account-k8s', 'dev-pipeline-bot', 'lambda-execution-role'],
      steps: ['Audit current permissions', 'Generate minimum permission sets', 'Apply permissions boundary']
    },
    {
      id: 'rec-004',
      priority: 'High',
      category: 'Network',
      title: 'Block Identified Malicious IP Ranges',
      description: '5 IPs with confirmed malicious activity should be blocked at WAF and security group level.',
      impact: 'Immediately stops active attacks from known threat actors',
      effort: 'Low',
      affectedResources: ['external-api-gw', 'prod-web-01', 'prod-web-02'],
      steps: ['Add IPs to WAF deny list', 'Update security group inbound rules', 'Enable geo-blocking for high-risk countries']
    },
    {
      id: 'rec-005',
      priority: 'Medium',
      category: 'Monitoring',
      title: 'Enable CloudTrail in All Regions',
      description: 'Activity logging is disabled in ap-southeast-1. Monitoring blind spot detected.',
      impact: 'Full audit trail for compliance and forensic investigation',
      effort: 'Low',
      affectedResources: ['ap-southeast-1'],
      steps: ['Enable CloudTrail multi-region', 'Configure S3 log destination', 'Set log retention to 365 days']
    },
    {
      id: 'rec-006',
      priority: 'Medium',
      category: 'IAM',
      title: 'Review and Remove Unused Service Accounts',
      description: '4 service accounts with no activity in 90+ days still carry elevated permissions.',
      impact: 'Reduces attack surface and simplifies access management',
      effort: 'Low',
      affectedResources: ['ci-cd-runner', 'lambda-execution-role'],
      steps: ['Identify dormant accounts via IAM Access Analyzer', 'Disable accounts', 'Schedule deletion after 30-day hold']
    }
  ];
}