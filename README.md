# 🚨 PS045: Emergency Incident Response & Rescue Resource Allocation System (Aegis Mesh)

> **Course**: 24SDCS03A - Service Oriented Architecture (SOA)  
> **Client / Organization**: *Aegis Preparedness & Emergency Response*  
> **Architecture**: Spring Boot 3 Microservices, Spring Cloud Netflix Eureka, Spring Cloud Gateway, OpenFeign Synchronous Orchestration, JWT Role-Based Access Control (RBAC), and React + Vite Command Dashboard.

---

## 📌 Executive Summary

The **Emergency Incident Response & Rescue Resource Allocation System** is an enterprise-grade emergency coordination engine engineered to facilitate real-time incident reporting, dynamic rescue resource allocation, and field rescue team dispatch during critical natural disasters and catastrophic public emergencies.

```
                                  ┌────────────────────────┐
                                  │  Netflix Eureka Server │
                                  │      (:8761)           │
                                  └───────────┬────────────┘
                                              │ Service Discovery
                    ┌─────────────────────────┴────────────────────────┐
                    │                                                  │
          ┌─────────▼───────────┐                            ┌─────────▼──────────┐
          │  Spring Cloud       │                            │  EIR-AUTH-SERVICE  │
          │  API Gateway (:8000)│────── JWT Verification ───>│      (:8001)       │
          └─────────┬───────────┘                            └────────────────────┘
                    │ Load-Balanced Routing (lb://)
        ┌───────────┼───────────────────────────┐
        │           │                           │
┌───────▼──────┐ ┌──▼──────────────┐ ┌──────────▼──────────┐ ┌──────────────────────┐
│ EIR-INCIDENT │ │ EIR-RESOURCE-1  │ │ EIR-RESOURCE-2      │ │ EIR-RESPONSE-SERVICE │
│ SERVICE      │ │ (Replica A)     │ │ (Replica B)         │ │ (OpenFeign           │
│ (:8002)      │ │ (:8003)         │ │ (:8004)             │ │  Orchestrator :8005) │
└───────┬──────┘ └───┬─────────────┘ └──────────┬──────────┘ └──────────┬───────────┘
        │            │                          │                       │
        └────────────┴──────────────────────────┴───────────────────────┘
                                     │
                             OpenFeign Sync Call
```

---

## 🏗️ Microservices Topology & Ports

| Service Name | Port | Description | Technologies |
| :--- | :---: | :--- | :--- |
| **`EIR-EUREKA-SERVER`** | `8761` | Central Service Registry & Heartbeat Health Monitor | Spring Cloud Netflix Eureka Server |
| **`EIR-API-GATEWAY`** | `8000` | Dynamic `lb://` Routing, Global CORS & JWT Gatekeeper | Spring Cloud Gateway, Reactive Web |
| **`EIR-AUTH-SERVICE`** | `8001` | JWT Generation & Role Validation (`OFFICIAL`, `DISPATCHER`, `RESPONDER`) | Spring Boot, Spring Security, jjwt |
| **`EIR-INCIDENT-SERVICE`**| `8002` | Emergency Incident Reporting, Triage & Casualty Tracking | Spring Data JPA, H2 In-Memory DB |
| **`EIR-RESOURCE-SERVICE`**| `8003` & `8004` | Fleet Management & Horizontal Load-Balanced Replicas | Spring Data JPA, Round-Robin LoadBalancing |
| **`EIR-RESPONSE-SERVICE`**| `8005` | Inter-Service Orchestrator (`Response -> Incident -> Resource`) | Spring Cloud OpenFeign, Spring Data JPA |
| **Tactical React UI** | `5173` | Bento-Grid Command Dashboard, 1-Click Dispatch, Ticket Generator | React 18, Vite, Lucide Icons, Modern CSS |

---

## 🚀 Quickstart Guide

### Option 1: 1-Click Startup (All Services + React Frontend)
Run the automated batch script:
```powershell
.\start-ps045.bat
```
*(To gracefully stop all services and free the ports, run `.\stop-ps045.bat`)*

### Option 2: Running via Maven
Start services in the following order:
```powershell
cd EIR-EUREKA-SERVER && mvn spring-boot:run
cd EIR-API-GATEWAY && mvn spring-boot:run
cd EIR-AUTH-SERVICE && mvn spring-boot:run
cd EIR-INCIDENT-SERVICE && mvn spring-boot:run
cd EIR-RESOURCE-SERVICE-1 && mvn spring-boot:run
cd EIR-RESOURCE-SERVICE-2 && mvn spring-boot:run
cd EIR-RESPONSE-SERVICE && mvn spring-boot:run
cd frontend && npm run dev
```

---

## 🔒 Default Role Credentials & RBAC

| Role | Username | Password | Access Capabilities |
| :--- | :--- | :--- | :--- |
| **`OFFICIAL`** (Commander) | `commander` | `aegis123` | Full Incident Logging, High-Level Analytics, Master Control |
| **`DISPATCHER`** (Ops Lead) | `dispatcher` | `aegis123` | 1-Click OpenFeign Dispatch Desk, Fleet Allocation, Ticket Generation |
| **`RESPONDER`** (Field Unit) | `responder` | `aegis123` | Field Tactical Pass, On-Scene Status Updates, Emergency SOS |

---

## 🧪 Automated Unit & Integration Testing

To execute automated JUnit 5 and `@DataJpaTest` suites:
```powershell
cd EIR-INCIDENT-SERVICE && mvn test
cd EIR-RESOURCE-SERVICE-1 && mvn test
```

---

## 📄 REST Client Suite
All REST endpoints can be executed directly using the provided [`requests-ps045.http`](requests-ps045.http) file in VS Code or IntelliJ HTTP Client.

---

## Run & Test

**Run everything:** double-click `run-aegis.bat` (starts Eureka, Auth, Incident, Resource 1 & 2, Response, Gateway and the React UI), then open http://localhost:5173.

**Demo logins** (password `aegis123`): `commander` (OFFICIAL), `dispatcher1` (DISPATCHER), `responder1` (RESPONDER), `admin` (ADMIN).

**API tests (Postman):** import `postman/Aegis-Mesh.postman_collection.json` and `postman/Aegis-Local.postman_environment.json`, select the *Aegis Local* environment and run the collection. From a terminal:

```
npx newman run postman/Aegis-Mesh.postman_collection.json -e postman/Aegis-Local.postman_environment.json
```

### Role permissions

| Action | ADMIN | OFFICIAL | DISPATCHER | RESPONDER |
| :--- | :---: | :---: | :---: | :---: |
| View incidents / resources / missions | yes | yes | yes | yes |
| Report incident | yes | yes | yes | yes |
| Update incident status, register/release resources, create & complete dispatch | yes | yes | yes | no |
| Delete incident / resource / completed mission | yes | yes | no | no |
| List users | yes | no | no | no |
