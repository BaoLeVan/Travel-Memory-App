# Travel Memory Map - Kien truc he thong

## 1. Tong quan

Travel Memory Map la ung dung giup nguoi dung luu lai nhung dia diem da tung ghe tham tren ban do the gioi, gan chung voi anh, ghi chu, cau chuyen va thong ke hanh trinh.

### Tech stack
- Frontend: React + Ionic
- Backend: NestJS
- Database: PostgreSQL + PostGIS
- ORM: Prisma
- AI: Claude
- Media storage: MinIO
- Cache / Queue: Redis + Bull
- Reverse proxy: Nginx
- Deploy: Docker Compose

---

## 2. Cau truc du an

```text
App_mapp/
├── backend/
│   ├── prisma/
│   └── src/
│       ├── modules/
│       │   ├── auth/
│       │   ├── users/
│       │   ├── locations/
│       │   ├── media/
│       │   ├── timeline/
│       │   ├── statistics/
│       │   ├── sharing/
│       │   └── ai/
│       └── prisma/
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── store/
│       ├── types/
│       └── utils/
├── nginx/
├── docker-compose.yml
└── ARCHITECTURE.md
```

---

## 3. Cac mien chuc nang chinh

### 3.1 Authentication
- Dang ky bang email/password
- Dang nhap
- Refresh token
- Google OAuth
- Lay thong tin ho so hien tai

### 3.2 Locations
- Tao, sua, xoa dia diem
- Xem danh sach co filter va phan trang
- Xem chi tiet dia diem
- Tim location gan mot toa do
- Lay danh sach quoc gia da di

### 3.3 Media
- Upload anh/video
- Gan media vao location
- Xu ly thumb / metadata bat dong bo

### 3.4 Timeline
- Gom location theo nam
- Xem lai hanh trinh theo thoi gian

### 3.5 Statistics
- Tong so dia diem
- Tong so quoc gia
- Tong so media
- Thong ke theo quoc gia / category / thang

### 3.6 Sharing
- Tao shared map cong khai
- Gan filter quoc gia / category
- Xem public bang slug
- Theo doi luot xem

### 3.7 AI
- Sinh travel story tu nhieu location
- Goi y caption cho anh
- Luu va xoa story da tao

---

## 4. Luong xu ly chinh

### 4.1 Tao location
1. Frontend gui form location len API `/locations`
2. Backend validate DTO
3. Prisma ghi vao bang `locations`
4. API tra location vua tao
5. Frontend reload danh sach / marker tren ban do

### 4.2 Mo chi tiet location va tao AI story
1. Nguoi dung mo `/locations/:id`
2. Frontend goi `/locations/:id`
3. Nguoi dung nhap prompt tuy chinh
4. Frontend goi `/ai/generate-story`
5. Backend lay location theo `locationIds`
6. AI provider sinh noi dung story
7. Backend luu vao bang `ai_stories`
8. Frontend hien thi noi dung vua tao

### 4.3 Tao shared map
1. Nguoi dung nhap title, description, filters, expire date
2. Frontend goi `POST /sharing`
3. Backend tao slug public
4. Shared map duoc luu trong `shared_maps`
5. Nguoi dung dung slug de chia se public URL

### 4.4 Xem shared map cong khai
1. Truy cap `/shared/:slug`
2. Frontend goi `GET /sharing/:slug`
3. Backend kiem tra slug, trang thai cong khai, thoi han
4. Backend tang `view_count`
5. Backend lay cac location dung bo loc
6. Frontend render map va marker cong khai

---

## 5. Database chinh

### User
- email
- passwordHash
- displayName
- avatarUrl
- googleId

### Location
- title
- description
- notes
- latitude / longitude
- country / city / address
- visitDate
- category
- rating

### Media
- type
- url
- thumbnailUrl
- metadata

### SharedMap
- slug
- title
- description
- isPublic
- expiresAt
- filters
- viewCount

### AiStory
- title
- content
- prompt
- locationIds

---

## 6. Goi y ky thuat tiep theo

- Tach lazy-load cho cac route lon
- Bo sung unit test cho service quan trong
- Them e2e test cho auth / sharing / ai story
- Toi uu bundle frontend bang code splitting sau hon
- Chuan hoa DTO cho phan `filters` va thong ke tra ve
