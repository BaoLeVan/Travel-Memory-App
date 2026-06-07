# De xuat chuc nang moi va flow nghiep vu

## 1. Trip Collections

### Muc tieu
Gom nhieu location thanh mot chuyen di hoan chinh thay vi chi la cac diem le.

### Flow
1. Nguoi dung tao mot trip moi
2. Nhap ten chuyen di, thoi gian bat dau/ket thuc, mo ta, anh cover
3. Chon cac location hien co de gan vao trip
4. Co the sap xep location theo timeline trong trip
5. Trang trip hien thi:
   - ban do route
   - nhat ky theo ngay
   - tong chi phi / tong so diem / tong media
6. Co the chia se ca trip nhu mot landing page rieng

---

## 2. Smart Media Import

### Muc tieu
Giam thao tac nhap tay khi nguoi dung upload anh tu dien thoai hoac may anh.

### Flow
1. Nguoi dung upload mot hoac nhieu anh/video
2. He thong doc EXIF / metadata
3. Tu goi y:
   - ngay chup
   - toa do
   - thanh pho/quoc gia gan dung
4. Neu location tuong ung da ton tai:
   - goi y gan vao location cu
5. Neu chua co:
   - goi y tao location moi tu metadata
6. AI co the sinh caption so bo cho tung anh

---

## 3. Wishlist / Want-To-Go

### Muc tieu
Phan tach noi da di va noi muon di.

### Flow
1. Nguoi dung tao diem wishlist tren ban do
2. Chon loai dia diem, uu tien, mua dep nhat, ly do muon di
3. Khi thuc su ghe tham:
   - chuyen wishlist thanh visited location
4. Dashboard hien thi:
   - so noi muon di
   - noi uu tien cao
   - noi gan vi tri hien tai
5. AI co the goi y itinerary ngan tu danh sach wishlist

---

## 4. Shared Map Landing Page nang cao

### Muc tieu
Bien shared map thanh trang chia se dep va ro cau chuyen hon.

### Flow
1. Khi tao shared map, nguoi dung chon theme hien thi
2. Chon visible fields:
   - chi ten dia diem
   - co mo ta
   - co media
   - co timeline
3. Chon bo cuc:
   - map first
   - story first
   - gallery first
4. Trang public hien thi them:
   - cover
   - intro text
   - danh sach noi bat
   - thong ke ngan
5. Nguoi xem co the copy link hoac mo ban do full screen

---

## 5. Offline Draft Sync

### Muc tieu
Cho phep nhap location ngay ca khi mat mang.

### Flow
1. Nguoi dung tao/sua location khi offline
2. App luu draft o local storage / IndexedDB
3. UI danh dau trang thai `Pending sync`
4. Khi co mang tro lai:
   - app tu dong dong bo
   - neu thanh cong chuyen sang `Synced`
   - neu loi hien thi retry
5. Neu xung dot du lieu:
   - cho phep chon local version hoac server version

---

## 6. Travel Insights AI

### Muc tieu
Tao insight tu dong tu du lieu hanh trinh.

### Flow
1. Nguoi dung vao trang Insights
2. Backend tong hop locations, categories, time, media
3. AI sinh cac insight nhu:
   - kieu du lich noi bat
   - quoc gia/quan an xuat hien nhieu nhat
   - mua di du lich nhieu nhat
   - goi y diem den tiep theo
4. Frontend hien thi duoi dang card / chart / story summary

---

## 7. Muc do uu tien de xuat

### Uu tien cao
- Trip Collections
- Smart Media Import
- Wishlist / Want-To-Go

### Uu tien trung binh
- Shared Map Landing Page nang cao
- Offline Draft Sync

### Uu tien nang cao
- Travel Insights AI
