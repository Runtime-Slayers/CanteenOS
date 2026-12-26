# Security Policy

## Supported Versions
| Version | Supported |
| :--- | :---: |
| `5.0.x` (Atelier Edition) | Yes |
| `< 5.0.0` | No |

## Reporting a Vulnerability
Please report security vulnerabilities responsibly via GitHub Security Advisories on this repository rather than opening a public issue. Include:
- Affected file/endpoint and reproduction steps
- Potential impact (especially around `/api/v1/security/scan`, static file serving, `node:sqlite` queries, or EU-14 Ring-0 Bio-Safety logic)

## Ring-0 Safety & Operational Scope
- **Allergen & HACCP Notice**: CanteenOS v5.0 provides software-level EU-14 Ring-0/Ring-1 modeling and HACCP `5°C–60°C` danger-zone classification for research and simulation. Physical food-service deployments must pair it with certified clinical/kitchen protocols.
- **Robotics Notice**: `ISO/TS 15066` Speed and Separation Monitoring (`computeISO15066SSM`) provides collaborative-application safety guidance and does not by itself certify any physical cobot hardware.
- **Secrets Policy**: Never commit `.env` files, `AGENSI_OAUTH_TOKEN`, `CLERK_PUBLISHABLE_KEY`, or live hospitality credentials.
