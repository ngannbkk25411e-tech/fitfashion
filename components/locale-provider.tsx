'use client';

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

export type Locale = 'en' | 'vi';
type LocaleContextValue = { locale: Locale; setLocale: (locale: Locale) => void };

const LocaleContext = createContext<LocaleContextValue>({ locale: 'en', setLocale: () => undefined });

const vietnamese: Record<string, string> = {
  'English': 'Tiếng Anh',
  'Vietnamese': 'Tiếng Việt',
  'Home': 'Trang chủ',
  'Our Story': 'Câu chuyện của chúng tôi',
  'Our story': 'Câu chuyện Fitfashion',
  'Shop': 'Cửa hàng',
  'Customize': 'Tùy chỉnh',
  'Virtual Try-On': 'Thử đồ ảo',
  'Support': 'Hỗ trợ',
  'My account': 'Tài khoản của tôi',
  'Wishlist': 'Danh sách yêu thích',
  'Shopping bag': 'Túi mua sắm',
  'Explore': 'Khám phá',
  'All styles': 'Tất cả sản phẩm',
  'Women': 'Nữ',
  'Men': 'Nam',
  'Girls': 'Bé gái',
  'Boys': 'Bé trai',
  'Here to help': 'Chúng tôi luôn sẵn sàng hỗ trợ',
  'Support & Policies': 'Hỗ trợ & Chính sách',
  'Track an order': 'Theo dõi đơn hàng',
  'Contact Fitfashion': 'Liên hệ Fitfashion',
  'Email': 'Email',
  'Phone': 'Điện thoại',
  'Address': 'Địa chỉ',
  'Fanpage': 'Trang Facebook',
  'FAQ': 'Câu hỏi thường gặp',
  'All rights reserved.': 'Đã đăng ký bản quyền.',
  'Find Your Fit · Meet Your Style': 'Tìm đúng phom dáng · Thể hiện phong cách',
  'A MORE PERSONAL WAY TO DRESS': 'Cách chọn trang phục dành riêng cho bạn',
  'Your Fit,': 'Phom dáng của bạn,',
  'Your Style': 'Phong cách của bạn',
  'Discover pieces that celebrate your shape, your personality, and every version of you.': 'Khám phá những thiết kế tôn lên vóc dáng, cá tính và mọi phiên bản của chính bạn.',
  'Explore styles': 'Khám phá sản phẩm',
  'A FIT THAT FEELS LIKE YOU': 'Phom dáng dành riêng cho bạn',
  'Meet your': 'Gặp gỡ',
  'best-fitting self.': 'phiên bản phù hợp nhất.',
  'Shop by': 'Mua sắm theo',
  'Category': 'Danh mục',
  'FIND YOUR EVERYDAY FAVOURITE': 'Tìm món đồ yêu thích mỗi ngày',
  'A CLOSER LOOK AT OUR STYLES': 'Khám phá kỹ hơn các thiết kế',
  'Meet the': 'Khám phá',
  'pieces.': 'các thiết kế.',
  'REAL VOICES, REAL EXPERIENCES': 'Chia sẻ thật, trải nghiệm thật',
  'What our community': 'Cộng đồng của chúng tôi',
  'says': 'nói gì',
  'Little notes from people who have tried Fitfashion.': 'Những chia sẻ từ khách hàng đã trải nghiệm Fitfashion.',
  'YOUR SELECTION': 'LỰA CHỌN CỦA BẠN',
  'Shopping': 'Giỏ hàng',
  'bag.': 'của bạn.',
  'Your bag is taking a little breather.': 'Giỏ hàng của bạn đang tạm nghỉ.',
  'When you find something you love, it will be waiting here.': 'Những món đồ bạn yêu thích sẽ được lưu tại đây.',
  'Filter cart items': 'Lọc sản phẩm trong giỏ hàng',
  'Filter by category': 'Lọc theo danh mục',
  'Filter by type': 'Lọc theo loại',
  'All types': 'Tất cả loại',
  'Tops': 'Áo',
  'Bottoms': 'Quần',
  'Skirts': 'Chân váy',
  'Search styles...': 'Tìm sản phẩm...',
  'Search cart items': 'Tìm sản phẩm trong giỏ',
  'Sort cart items': 'Sắp xếp sản phẩm',
  'Featured': 'Nổi bật',
  'Name A–Z': 'Tên A–Z',
  'styles in your bag': 'sản phẩm trong giỏ',
  'Solid colour': 'Màu trơn',
  'Text:': 'Nội dung:',
  'Base colour:': 'Màu nền:',
  'Pattern colour:': 'Màu họa tiết:',
  'Position:': 'Vị trí:',
  'Rotation:': 'Góc xoay:',
  'Size:': 'Kích cỡ:',
  'each': 'mỗi sản phẩm',
  'Decrease quantity': 'Giảm số lượng',
  'Increase quantity': 'Tăng số lượng',
  'Remove': 'Xóa',
  'No matching styles.': 'Không tìm thấy sản phẩm phù hợp.',
  'Try another search or adjust your filters to see more items.': 'Thử từ khóa khác hoặc điều chỉnh bộ lọc.',
  'Clear filters': 'Xóa bộ lọc',
  'Order summary': 'Tóm tắt đơn hàng',
  'Review your selected items and sizes before continuing.': 'Kiểm tra sản phẩm và kích cỡ trước khi tiếp tục.',
  'Continue to checkout': 'Tiến hành thanh toán',
  'Secure': 'Thanh toán',
  'checkout.': 'an toàn.',
  'Shipping information': 'Thông tin giao hàng',
  'Full name': 'Họ và tên',
  'Email address': 'Địa chỉ email',
  'Phone number': 'Số điện thoại',
  'City / Province': 'Tỉnh / Thành phố',
  'District': 'Quận / Huyện',
  'Ward / Commune': 'Phường / Xã',
  'Street address': 'Địa chỉ cụ thể',
  'Order notes': 'Ghi chú đơn hàng',
  'Optional delivery notes': 'Ghi chú giao hàng (không bắt buộc)',
  'Shipping method': 'Phương thức giao hàng',
  'Standard delivery': 'Giao hàng tiêu chuẩn',
  'Express delivery': 'Giao hàng nhanh',
  '3–5 business days': '3–5 ngày làm việc',
  '1–2 business days': '1–2 ngày làm việc',
  'Your vouchers': 'Voucher của bạn',
  'No vouchers collected yet': 'Bạn chưa lưu voucher nào',
  'Visit Home to collect an offer and use it here.': 'Truy cập Trang chủ để lưu ưu đãi và sử dụng tại đây.',
  'Collect vouchers': 'Lưu voucher',
  'Vouchers are available to members': 'Voucher dành cho thành viên',
  'Sign in or create an account to collect and apply vouchers.': 'Đăng nhập hoặc tạo tài khoản để lưu và sử dụng voucher.',
  'Payment method': 'Phương thức thanh toán',
  'Cash on delivery': 'Thanh toán khi nhận hàng',
  'Bank transfer': 'Chuyển khoản ngân hàng',
  'Place order': 'Đặt hàng',
  'Placing order…': 'Đang đặt hàng…',
  'Your order and stock quantities are recorded securely when you place the order.': 'Đơn hàng và số lượng tồn kho sẽ được ghi nhận an toàn khi bạn đặt hàng.',
  'Subtotal': 'Tạm tính',
  'Shipping': 'Phí giao hàng',
  'Total': 'Tổng cộng',
  'ORDER RECEIVED': 'ĐÃ TIẾP NHẬN ĐƠN HÀNG',
  'Thank you for your': 'Cảm ơn bạn đã',
  'order.': 'đặt hàng.',
  'Your order has been created successfully. Save your Order ID to check delivery progress at any time.': 'Đơn hàng đã được tạo thành công. Hãy lưu Mã đơn hàng để kiểm tra tình trạng giao hàng bất cứ lúc nào.',
  'YOUR ORDER ID': 'MÃ ĐƠN HÀNG',
  'Copy Order ID': 'Sao chép mã đơn',
  'Copied': 'Đã sao chép',
  'Order total': 'Tổng đơn hàng',
  'Complete your bank transfer': 'Hoàn tất chuyển khoản',
  'Download QR code': 'Tải mã QR',
  'Track this order': 'Theo dõi đơn hàng này',
  'View my account': 'Xem tài khoản',
  'Create an account': 'Tạo tài khoản',
  'Continue shopping': 'Tiếp tục mua sắm',
  'Your bag is empty.': 'Giỏ hàng của bạn đang trống.',
  'Add something you love before heading to checkout.': 'Thêm sản phẩm yêu thích trước khi tiến hành thanh toán.',
  'Explore the shop': 'Khám phá cửa hàng',
  'Checking your account…': 'Đang kiểm tra tài khoản…',
  'Please wait while we verify your sign-in status.': 'Vui lòng đợi trong khi chúng tôi xác minh trạng thái đăng nhập.',
  'WELCOME TO FITFASHION': 'CHÀO MỪNG ĐẾN VỚI FITFASHION',
  'Your style,': 'Phong cách của bạn,',
  'your space.': 'không gian của bạn.',
  'Sign in': 'Đăng nhập',
  'Welcome back': 'Chào mừng bạn quay lại',
  'Join Fitfashion': 'Tham gia Fitfashion',
  'Sign in to view your profile and order history.': 'Đăng nhập để xem hồ sơ và lịch sử mua hàng.',
  'Create an account to make your next purchase.': 'Tạo tài khoản để thuận tiện cho lần mua sắm tiếp theo.',
  'Password': 'Mật khẩu',
  'Forgot password?': 'Quên mật khẩu?',
  'Need help?': 'Bạn cần hỗ trợ?',
  'Visit our support centre': 'Truy cập trung tâm hỗ trợ',
  'YOUR FITFASHION ACCOUNT': 'TÀI KHOẢN FITFASHION CỦA BẠN',
  'My': 'Hồ sơ',
  'Profile.': 'của tôi.',
  'Manage your account and find every order you have placed.': 'Quản lý tài khoản và xem tất cả đơn hàng bạn đã đặt.',
  'Sign out': 'Đăng xuất',
  'Account active': 'Tài khoản đang hoạt động',
  'Member since': 'Thành viên từ',
  'YOUR PURCHASES': 'ĐƠN HÀNG CỦA BẠN',
  'Order': 'Đơn hàng',
  'history.': 'đã mua.',
  'No orders yet': 'Bạn chưa có đơn hàng nào',
  'Your completed checkouts will appear here, along with their Order IDs and delivery status.': 'Các đơn hàng đã đặt sẽ xuất hiện tại đây cùng Mã đơn hàng và trạng thái giao hàng.',
  'DELIVERY DETAILS': 'THÔNG TIN GIAO NHẬN',
  'Saved': 'Đã lưu',
  'addresses.': 'địa chỉ.',
  'Save multiple recipient names, phone numbers and delivery addresses for faster checkout. Addresses are private to your account.': 'Lưu nhiều tên người nhận, số điện thoại và địa chỉ giao hàng để thanh toán nhanh hơn. Địa chỉ chỉ hiển thị trong tài khoản của bạn.',
  'Loading your saved addresses…': 'Đang tải địa chỉ đã lưu…',
  'You have not saved a delivery address yet. Your address will also be saved automatically after an order.': 'Bạn chưa lưu địa chỉ giao hàng nào. Địa chỉ cũng sẽ được tự động lưu sau khi bạn đặt hàng.',
  'Default address': 'Địa chỉ mặc định',
  'Set as default': 'Đặt làm mặc định',
  'Add a delivery address': 'Thêm địa chỉ giao hàng',
  'Recipient name': 'Tên người nhận',
  'House number and street': 'Số nhà, tên đường',
  'Ward or commune': 'Phường hoặc xã',
  'Save address': 'Lưu địa chỉ',
  'Saving…': 'Đang lưu…',
  'Use a saved address': 'Sử dụng địa chỉ đã lưu',
  'Enter a new address': 'Nhập địa chỉ mới',
  'THE FITTING ROOM': 'PHÒNG THỬ ĐỒ',
  'Your fit,': 'Phom dáng của bạn,',
  'in 3D.': 'trong không gian 3D.',
  'Enter your measurements': 'Nhập số đo cơ thể',
  'Enter your height, weight and three body measurements to find the closest matching model.': 'Nhập chiều cao, cân nặng và số đo ba vòng để tìm model có vóc dáng phù hợp nhất.',
  'Height': 'Chiều cao',
  'Weight': 'Cân nặng',
  'Bust': 'Vòng ngực',
  'Waist': 'Vòng eo',
  'Hips': 'Vòng hông',
  'View your 3D try-on': 'Xem thử đồ 3D',
  'PRODUCT SELECTED': 'SẢN PHẨM ĐÃ CHỌN',
  'YOUR SELECTED ITEM': 'SẢN PHẨM BẠN ĐÃ CHỌN',
  'YOUR FIT RESULT': 'KẾT QUẢ THỬ ĐỒ',
  'MATCHING MODEL': 'MODEL PHÙ HỢP',
  'RECOMMENDED SIZE': 'KÍCH CỠ ĐỀ XUẤT',
  'Reset view': 'Đặt lại góc nhìn',
  'Rotate': 'Xoay',
  'Pause': 'Tạm dừng',
  'Loading 3D model…': 'Đang tải model 3D…',
  'Model could not be loaded': 'Không thể tải model',
  'Try again': 'Thử lại',
  'The 3D model is wearing the selected product': 'Model 3D đang mặc sản phẩm bạn đã chọn',
  'Drag to rotate · Scroll to zoom': 'Kéo để xoay · Cuộn để phóng to/thu nhỏ',
  'Edit measurements': 'Chỉnh sửa số đo',
  'Try another product': 'Thử sản phẩm khác',
  'Change product': 'Đổi sản phẩm',
  'Buy size': 'Mua size',
  'items available': 'sản phẩm còn hàng',
  'This size is currently out of stock.': 'Size này hiện đã hết hàng.',
  'This product is currently out of stock.': 'Sản phẩm này hiện đã hết hàng.',
  'This product is out of stock, so virtual try-on is unavailable right now.': 'Sản phẩm này hiện đã hết hàng nên tạm thời không thể thử đồ.',
  'A matching 3D model is not available for this product yet.': 'Sản phẩm này hiện chưa có model 3D phù hợp.',
  'This is an approximate 3D preview using a similar product model. Colour and garment details may differ from the selected item.': 'Đây là bản xem trước 3D gần đúng bằng model của sản phẩm tương tự. Màu sắc và chi tiết trang phục có thể khác sản phẩm bạn chọn.',
  'The fitting room is empty.': 'Phòng thử đồ đang trống.',
  'Return to the catalogue and choose a product to start trying it on. Only one product is supported per session.': 'Quay lại danh mục và chọn sản phẩm để bắt đầu thử đồ. Mỗi lượt chỉ hỗ trợ một sản phẩm.',
  'FAQ & Help Center': 'Câu hỏi thường gặp & Trung tâm hỗ trợ',
  'Fitfashion Assistant': 'Trợ lý Fitfashion',
  'Online support': 'Hỗ trợ trực tuyến',
  'QUICK REPLIES': 'CÂU HỎI NHANH',
  'Prices & promotions': 'Giá & khuyến mãi',
  'Delivery & shipping fees': 'Giao hàng & phí vận chuyển',
  'Returns & exchanges': 'Đổi trả & hoàn hàng',
  'Speak to our team': 'Liên hệ nhân viên',
  'Track my order': 'Theo dõi đơn hàng',
  'Track order': 'Theo dõi đơn hàng',
  'Track Order': 'Theo dõi đơn hàng',
  'Open Track Order': 'Mở trang theo dõi đơn hàng',
  'To track your order, use the Track Order link in the footer. Open that page and enter your Order ID to view the latest status.': 'Để theo dõi đơn hàng, hãy chọn mục Theo dõi đơn hàng ở cuối trang (footer). Tại trang đó, bạn tự nhập Mã đơn hàng để xem trạng thái mới nhất.',
  'Type your question here…': 'Nhập câu hỏi của bạn tại đây…',
  'Type your question': 'Nhập câu hỏi',
  'Send message': 'Gửi tin nhắn',
  'Choose a quick reply or type a question to get started.': 'Chọn câu hỏi nhanh hoặc nhập nội dung bạn cần hỗ trợ.',
  'Prices and promotions': 'Giá cả và khuyến mãi',
  'Delivery and shipping fees': 'Giao hàng và phí vận chuyển',
  'Returns and exchanges': 'Đổi trả và hoàn hàng',
  'Speak to a support representative': 'Liên hệ nhân viên hỗ trợ',
  'I couldn’t find a suitable answer. Please choose one of the topics below or contact our customer care team.': 'Tôi chưa tìm được câu trả lời phù hợp. Vui lòng chọn một chủ đề bên dưới hoặc liên hệ bộ phận chăm sóc khách hàng.',
  'Our chat is not currently connected to a live representative. Please call 0985144746 during support hours (8:00 AM–9:00 PM) or email fitfashion.cskh@gmail.com for assistance.': 'Khung chat hiện chưa kết nối trực tiếp với nhân viên. Vui lòng gọi 0985144746 trong giờ hỗ trợ (8:00–21:00) hoặc email fitfashion.cskh@gmail.com để được trợ giúp.',
  'Shipping fees depend on the delivery method: Standard delivery is VND 35,000 and Express delivery is VND 50,000.': 'Phí vận chuyển tùy thuộc phương thức giao hàng: tiêu chuẩn là 35.000 VNĐ và giao nhanh là 50.000 VNĐ.',
  'Estimated delivery time:': 'Thời gian giao hàng dự kiến:',
  'Ho Chi Minh City: 1–2 days': 'TP. Hồ Chí Minh: 1–2 ngày',
  'Other provinces and cities: 3–5 days': 'Các tỉnh, thành phố khác: 3–5 ngày',
  'You can inspect your order upon delivery.': 'Bạn có thể đồng kiểm khi nhận hàng.',
  'Fitfashion currently offers vouchers that signed-in members can collect and apply at checkout.': 'Fitfashion hiện có các voucher mà thành viên đăng nhập có thể lưu và áp dụng khi thanh toán.',
  'We accept returns or exchanges within 7 days of delivery for manufacturing defects or incorrect items. Please email photos or a video of the issue together with your Order ID to fitfashion.cskh@gmail.com. Our customer care team will assist you.': 'Fitfashion hỗ trợ đổi trả trong vòng 7 ngày kể từ khi nhận hàng nếu sản phẩm có lỗi sản xuất hoặc giao sai. Vui lòng gửi hình ảnh/video và Mã đơn hàng tới fitfashion.cskh@gmail.com để được hỗ trợ.',
  'Find Your Fit': 'Tìm đúng phom dáng',
  'Meet Your Style': 'Thể hiện phong cách',
  'Minimal Cream Sweater': 'Áo len kem tối giản',
  'Cream Open-Collar Knit Polo': 'Áo len polo cổ mở màu kem',
  'White T-Shirt with Red Trim': 'Áo thun trắng viền đỏ',
  'White T-Shirt with Blue Trim': 'Áo thun trắng viền xanh',
  'Navy Wide-Leg Trousers': 'Quần tây ống rộng xanh than',
  'Pastel Pink Bubble Skirt': 'Chân váy bong bóng hồng pastel',
  'Pastel Pink Wide-Leg Trousers': 'Quần ống rộng hồng pastel',
  'Elegant Cream Wide-Leg Trousers': 'Quần ống rộng màu kem thanh lịch',
  'Minimal Cream A-Line Skirt': 'Chân váy chữ A màu kem tối giản',
  'Pink Peter Pan Collar Blouse': 'Áo blouse hồng cổ Peter Pan',
  'White Peter Pan Collar Blouse': 'Áo blouse trắng cổ Peter Pan',
  'Minimal White Peter Pan Blouse': 'Áo blouse trắng cổ Peter Pan tối giản',
  'Classic White Lace Peplum Blouse': 'Áo blouse ren trắng peplum cổ điển',
  'Minimal Pink A-Line Skirt': 'Chân váy chữ A hồng tối giản',
  'Elegant Cream Polo with Brown Collar': 'Áo polo kem cổ nâu thanh lịch',
  'White Polo with Navy and Cream Trim': 'Áo polo trắng phối viền navy và kem',
  'Navy Point-Collar Shirt': 'Áo sơ mi navy cổ nhọn',
  'Utility Brown Cargo Trousers': 'Quần cargo nâu tiện dụng',
  'Minimal Black Wide-Leg Jeans': 'Quần jeans đen ống rộng tối giản',
  'Minimal Cream Trousers': 'Quần kem tối giản',
  'White Pinstripe Off-Shoulder Blouse': 'Áo blouse trễ vai trắng kẻ sọc',
  'Pastel Blue Wide-Collar Blouse': 'Áo blouse xanh pastel cổ rộng',
  'White Shirt with Black Corset Detail': 'Áo sơ mi trắng chi tiết corset đen',
  'White Shirt with Burgundy Corset Detail': 'Áo sơ mi trắng chi tiết corset burgundy',
  'Silky Blush Pink Pleated Skirt': 'Chân váy xếp ly hồng phấn',
  'Dusty Blue Satin Pencil Skirt': 'Chân váy bút chì satin xanh dusty',
  'Ivory Silk Bow Blouse': 'Áo blouse lụa ivory thắt nơ',
  'Cream Tailored Wide-Leg Trousers': 'Quần tây ống rộng màu kem',
  'Pear-shaped': 'Dáng quả lê',
  'Inverted triangle': 'Dáng tam giác ngược',
  'Short and slim': 'Thấp và gầy',
  'Tall and slim': 'Cao và gầy',
  'Short and balanced': 'Thấp và cân đối',
  'Tall and balanced': 'Cao và cân đối',
  'Short and full-figured': 'Thấp và đầy đặn',
  'Tall and full-figured': 'Cao và đầy đặn',
  "Website language": "Ngôn ngữ website",
  "FITFASHION STYLES": "BỘ SƯU TẬP FITFASHION",
  "Find your": "Tìm thấy",
  "style.": "phong cách của bạn.",
  "Thoughtful pieces for every age, every mood, every you.": "Những thiết kế chỉn chu cho mọi độ tuổi, tâm trạng và cá tính.",
  "No styles found.": "Không tìm thấy sản phẩm.",
  "Try another search or filter.": "Thử từ khóa hoặc bộ lọc khác.",
  "We couldn’t find that style.": "Chúng tôi không tìm thấy sản phẩm này.",
  "Back to the shop": "Quay lại cửa hàng",
  "Material": "Chất liệu",
  "Fit": "Phom dáng",
  "Colour options": "Màu sắc",
  "SELECT SIZE": "CHỌN KÍCH CỠ",
  "Available stock by size": "Tồn kho theo kích cỡ",
  "Live stock information is temporarily unavailable. Stock will be checked again at checkout.": "Thông tin tồn kho tạm thời không khả dụng. Tồn kho sẽ được kiểm tra lại khi thanh toán.",
  "Add to bag": "Thêm vào giỏ",
  "Buy now": "Mua ngay",
  "Try on in 3D": "Thử đồ 3D",
  "View bag": "Xem giỏ hàng",
  "Size guide": "Bảng kích cỡ",
  "MEASUREMENTS IN CM": "SỐ ĐO TÍNH BẰNG CM",
  "MORE TO EXPLORE": "KHÁM PHÁ THÊM",
  "You may also": "Bạn cũng có thể",
  "like.": "yêu thích.",
  "Discover more styles selected to complement your find.": "Khám phá thêm các thiết kế được chọn để kết hợp với sản phẩm này.",
  "LIVE 3D PREVIEW": "XEM TRƯỚC 3D TRỰC TIẾP",
  "Preview initialization failed": "Không thể khởi tạo bản xem trước",
  "3D preview could not start.": "Không thể bắt đầu bản xem trước 3D.",
  "You can still choose the garment colour, pattern, text and size, then add your design to the bag.": "Bạn vẫn có thể chọn màu trang phục, họa tiết, nội dung chữ và kích cỡ, sau đó thêm thiết kế vào giỏ hàng.",
  "Technical error details": "Chi tiết lỗi kỹ thuật",
  "Try preview again": "Thử xem trước lại",
  "Loading 3D garment…": "Đang tải trang phục 3D…",
  "Move mode is on: drag directly on the garment to reposition your text.": "Chế độ di chuyển đang bật: kéo trực tiếp trên trang phục để đổi vị trí chữ.",
  "Preview updates as you customise. Rotate the model to inspect your design.": "Bản xem trước cập nhật khi bạn tùy chỉnh. Xoay model để kiểm tra thiết kế.",
  "FITFASHION · 3D DESIGN STUDIO": "FITFASHION · STUDIO THIẾT KẾ 3D",
  "ROTATE · COLOUR · PERSONALISE": "XOAY · PHỐI MÀU · CÁ NHÂN HÓA",
  "Shirt": "Áo",
  "Pants": "Quần",
  "CUSTOM-MADE PIECE": "SẢN PHẨM THIẾT KẾ RIÊNG",
  "One flat price for your design": "Một mức giá cố định cho thiết kế của bạn",
  "DESIGN STUDIO": "STUDIO THIẾT KẾ",
  "Make it": "Tạo nên",
  "yours.": "dấu ấn riêng.",
  "Personalise every little detail.": "Cá nhân hóa từng chi tiết nhỏ.",
  "Reset": "Đặt lại",
  "01 · Base colour": "01 · Màu nền",
  "02 · Pattern": "02 · Họa tiết",
  "Pattern colour": "Màu họa tiết",
  "Pattern size": "Kích thước họa tiết",
  "03 · Personal text": "03 · Nội dung cá nhân",
  "Optional": "Không bắt buộc",
  "Text colour": "Màu chữ",
  "Text size": "Kích thước chữ",
  "Text placement": "Vị trí chữ",
  "Drag on the 3D garment or fine-tune below.": "Kéo chữ trên trang phục 3D hoặc tinh chỉnh bên dưới.",
  "Horizontal position": "Vị trí ngang",
  "Vertical position": "Vị trí dọc",
  "Rotate text": "Xoay chữ",
  "Reset text placement": "Đặt lại vị trí chữ",
  "04 · Select size": "04 · Chọn kích cỡ",
  "Custom item price": "Giá sản phẩm tùy chỉnh",
  "Add custom design to bag": "Thêm thiết kế vào giỏ",
  "Added to your bag.": "Đã thêm vào giỏ hàng.",
  "Every customised shirt or pair of pants costs 350,000₫.": "Mỗi áo hoặc quần được tùy chỉnh có giá 350.000₫.",
  "ABOUT US · FITFASHION": "VỀ CHÚNG TÔI · FITFASHION",
  "What will that dress": "Chiếc váy đó sẽ trông",
  "look like on you?": "như thế nào khi bạn mặc?",
  "Find Your Fit, Meet Your Style": "Tìm đúng phom dáng, thể hiện phong cách",
  "You’ve found a colour you love. Now picture where the hem will fall, which size works with your measurements, and which jacket would complete the look. With Fitfashion, you can try on an entire outfit at home before placing an order.": "Bạn đã tìm được màu sắc yêu thích. Hãy hình dung độ dài trang phục, kích cỡ phù hợp với số đo và chiếc áo khoác hoàn thiện bộ đồ. Với Fitfashion, bạn có thể thử cả bộ trang phục tại nhà trước khi đặt hàng.",
  "Explore the 3D fitting room": "Khám phá phòng thử đồ 3D",
  "Your style, your way": "Phong cách của bạn, theo cách của bạn",
  "WHY WE STARTED": "LÝ DO CHÚNG TÔI BẮT ĐẦU",
  "Why did we start": "Vì sao chúng tôi xây dựng",
  "Fitfashion?": "Fitfashion?",
  "A dress that falls just below the knee on a model may reach the middle of your calf when you wear it. A pair of trousers may fit your waist in size S, while your hips fall into the size M range. And when a store is far away, trying on just a few pieces can take up an entire afternoon.": "Một chiếc váy dài dưới gối trên người mẫu có thể chạm giữa bắp chân khi bạn mặc. Một chiếc quần có thể vừa eo ở size S nhưng phần hông lại phù hợp size M. Và khi cửa hàng ở xa, việc thử vài món đồ cũng có thể mất cả buổi chiều.",
  "Fitfashion grew out of moments like these. We want you to choose clothes based on": "Fitfashion ra đời từ những trải nghiệm như vậy. Chúng tôi muốn bạn chọn trang phục dựa trên",
  "your measurements, your body shape, and the way you love to dress": "số đo, vóc dáng và phong cách bạn yêu thích",
  ". Whether you’re looking for a top for class or planning an outfit for graduation, you can take your time exploring the combinations you like right here on our website.": ". Dù bạn tìm áo đi học hay chuẩn bị trang phục tốt nghiệp, bạn có thể thoải mái khám phá những cách phối đồ mình yêu thích ngay trên website.",
  "OUR MISSION": "SỨ MỆNH CỦA CHÚNG TÔI",
  "More confidence in every": "Tự tin hơn trong mỗi",
  "choice.": "lựa chọn.",
  "Fitfashion wants to help young people feel more confident when shopping for clothes and accessories online. We’re working towards a shopping experience where you can preview garments on a model shaped around your measurements, explore different outfit combinations, and check each product’s size chart before making a decision.": "Fitfashion mong muốn giúp người trẻ tự tin hơn khi mua sắm quần áo và phụ kiện trực tuyến. Chúng tôi hướng tới trải nghiệm cho phép bạn xem trước trang phục trên model dựa theo số đo, khám phá các cách phối đồ và kiểm tra bảng size của từng sản phẩm trước khi quyết định.",
  "3D VIRTUAL FITTING ROOM": "PHÒNG THỬ ĐỒ ẢO 3D",
  "Your journey starts in the": "Hành trình của bạn bắt đầu tại",
  "3D fitting room.": "phòng thử đồ 3D.",
  "Three simple steps to make your next outfit feel more personal.": "Ba bước đơn giản để bộ trang phục tiếp theo mang dấu ấn riêng của bạn.",
  "STEP 01": "BƯỚC 01",
  "Create a model from your measurements.": "Tạo model từ số đo của bạn.",
  "Enter your height and measurements, such as bust, waist, and hips. You can also add your weight and adjust your model’s proportions to get a closer visual idea of how garments may look on your body.": "Nhập chiều cao và các số đo như vòng ngực, vòng eo và vòng hông. Bạn cũng có thể nhập cân nặng và điều chỉnh tỷ lệ model để hình dung trang phục khi mặc lên người.",
  "STEP 02": "BƯỚC 02",
  "Try on pieces and style them for the occasion.": "Thử trang phục và phối đồ theo từng dịp.",
  "A blazer could go with wide-leg trousers for a presentation, or with a skirt for graduation photos. Try both combinations and see which one feels more like you.": "Một chiếc blazer có thể kết hợp với quần ống rộng khi thuyết trình hoặc chân váy khi chụp ảnh tốt nghiệp. Hãy thử cả hai cách phối và chọn phong cách phù hợp với bạn.",
  "STEP 03": "BƯỚC 03",
  "Check the size before you order.": "Kiểm tra kích cỡ trước khi đặt hàng.",
  "A 3D preview helps you picture the fit and proportions. Each product’s size chart shows the suitable body measurement range and garment measurements, such as skirt length or trouser waist circumference.": "Bản xem trước 3D giúp bạn hình dung phom dáng và tỷ lệ. Bảng size của từng sản phẩm cung cấp khoảng số đo cơ thể phù hợp và số đo trang phục như chiều dài váy hoặc vòng eo quần.",
  "A MORE INFORMED CHOICE": "LỰA CHỌN CÓ CƠ SỞ HƠN",
  "See the outfit.": "Hình dung trang phục.",
  "Check the details.": "Kiểm tra từng chi tiết.",
  "Explore outfit combinations and review the measurements that matter before ordering.": "Khám phá cách phối đồ và xem các số đo quan trọng trước khi đặt hàng.",
  "What to compare before ordering": "Những thông số cần so sánh trước khi đặt hàng",
  "BODY MEASUREMENTS": "SỐ ĐO CƠ THỂ",
  "GARMENT MEASUREMENTS": "SỐ ĐO TRANG PHỤC",
  "Garment width": "Chiều ngang trang phục",
  "Trouser waist": "Vòng eo quần",
  "Skirt or trouser length": "Chiều dài váy hoặc quần",
  "Every product page includes its own size chart, so you can review the relevant details before choosing.": "Mỗi trang sản phẩm đều có bảng size riêng để bạn kiểm tra các thông số liên quan trước khi chọn.",
  "OUR SELECTION & APPROACH": "LỰA CHỌN & ĐỊNH HƯỚNG",
  "From Vietnamese ateliers": "Từ các xưởng may Việt Nam",
  "to your wardrobe.": "đến tủ đồ của bạn.",
  "CURATED WITH CARE": "ĐƯỢC TUYỂN CHỌN TỈ MỈ",
  "Thoughtfully selected for different occasions.": "Được chọn lựa phù hợp với nhiều dịp khác nhau.",
  "Fitfashion aims to work with Vietnamese garment workshops and fashion businesses to curate clothing and accessories for different occasions. Every product page presents the price, fabric, silhouette, and size chart, helping you compare before you choose.": "Fitfashion hướng tới hợp tác với các xưởng may và doanh nghiệp thời trang Việt Nam để tuyển chọn quần áo, phụ kiện cho nhiều dịp. Mỗi trang sản phẩm cung cấp giá, chất liệu, phom dáng và bảng size để bạn so sánh trước khi lựa chọn.",
  "OUR BUSINESS MODEL": "MÔ HÌNH KINH DOANH",
  "A direct connection with Fitfashion.": "Kết nối trực tiếp với Fitfashion.",
  "Fitfashion sells directly through its website using a": "Fitfashion bán hàng trực tiếp qua website theo mô hình",
  "B2C (business-to-consumer)": "B2C (doanh nghiệp đến người tiêu dùng)",
  "model. You place your order with Fitfashion, and we are your point of contact for questions about products, sizing, or your order.": ". Bạn đặt hàng trực tiếp với Fitfashion và chúng tôi là đầu mối hỗ trợ các câu hỏi về sản phẩm, kích cỡ hoặc đơn hàng.",
  "WHAT COMES NEXT": "ĐIỀU GÌ SẼ ĐẾN TIẾP THEO",
  "A little idea can become": "Một ý tưởng nhỏ có thể trở thành",
  "your next favourite look.": "bộ trang phục yêu thích tiếp theo.",
  "“I need an outfit for my graduation photos”": "“Tôi cần một bộ trang phục để chụp ảnh tốt nghiệp”",
  "—and discover a few combinations worth trying. Our next step is to develop outfit recommendations based on occasion and personal preferences, helping you move from an idea to a complete look in the fitting room.": "—và khám phá một vài cách phối đáng thử. Bước tiếp theo là phát triển gợi ý trang phục dựa trên dịp sử dụng và sở thích cá nhân, giúp bạn biến ý tưởng thành một diện mạo hoàn chỉnh trong phòng thử đồ.",
  "Discover your fit": "Khám phá phom dáng phù hợp",
  "Support &": "Hỗ trợ &",
  "Policies.": "Chính sách.",
  "Everything you need to know for a more confident and comfortable shopping experience with Fitfashion.": "Mọi thông tin bạn cần để có trải nghiệm mua sắm tự tin và thoải mái hơn cùng Fitfashion.",
  "Currency": "Tiền tệ",
  "All product prices listed on the Fitfashion website are calculated in Vietnamese Dong (VND).": "Tất cả giá sản phẩm trên website Fitfashion được niêm yết bằng Việt Nam Đồng (VND).",
  "Taxes and Surcharges": "Thuế và phụ phí",
  "The selling price displayed on each product is the final retail price inclusive of VAT.": "Giá hiển thị trên từng sản phẩm là giá bán lẻ cuối cùng đã bao gồm VAT.",
  "Product prices do not include shipping fees. Delivery fees will be automatically calculated by the system and clearly displayed at the checkout step before the customer confirms the order.": "Giá sản phẩm chưa bao gồm phí vận chuyển. Phí giao hàng được hệ thống tự động tính và hiển thị rõ tại bước thanh toán trước khi khách hàng xác nhận đơn.",
  "The shop commits not to charge any additional packaging fees or hidden costs beyond the confirmed total order value.": "Cửa hàng cam kết không thu thêm phí đóng gói hoặc chi phí ẩn ngoài tổng giá trị đơn hàng đã xác nhận.",
  "1. Purpose and Scope of Information Collection": "1. Mục đích và phạm vi thu thập thông tin",
  "We only collect necessary information to process orders and provide customer care, including:": "Chúng tôi chỉ thu thập thông tin cần thiết để xử lý đơn hàng và chăm sóc khách hàng, bao gồm:",
  "Full name, phone number, email, and shipping address. Customers are solely responsible for the accuracy of the provided information.": "Họ tên, số điện thoại, email và địa chỉ giao hàng. Khách hàng chịu trách nhiệm về tính chính xác của thông tin đã cung cấp.",
  "2. Scope of Information Use": "2. Phạm vi sử dụng thông tin",
  "Customer information is strictly used internally within the operational scope of Fitfashion to:": "Thông tin khách hàng chỉ được sử dụng nội bộ trong phạm vi hoạt động của Fitfashion để:",
  "Confirm orders, deliver goods, and support product returns/exchanges.": "Xác nhận đơn hàng, giao hàng và hỗ trợ đổi/trả sản phẩm.",
  "Contact customers to resolve complaints or notify them of order changes.": "Liên hệ khách hàng để giải quyết khiếu nại hoặc thông báo thay đổi đơn hàng.",
  "3. Information Storage Period": "3. Thời hạn lưu trữ thông tin",
  "Customers' personal data will be stored on our secure system until a cancellation request is made by the customer or when the shop ceases operations.": "Dữ liệu cá nhân của khách hàng được lưu trữ trên hệ thống bảo mật cho đến khi khách hàng gửi yêu cầu hủy hoặc cửa hàng ngừng hoạt động.",
  "4. Address of the Unit Collecting and Managing Personal Information": "4. Địa chỉ đơn vị thu thập và quản lý thông tin cá nhân",
  "Business Entity:": "Đơn vị kinh doanh:",
  "[Company Name / Business Household on license]": "[Tên công ty / Hộ kinh doanh trên giấy phép]",
  "[Registered Head Office Address]": "[Địa chỉ trụ sở đăng ký]",
  "Hotline:": "Đường dây nóng:",
  "[Phone Number]": "[Số điện thoại]",
  "Email:": "Email:",
  "[Contact Email]": "[Email liên hệ]",
  "5. Means and Tools for Users to Access and Edit Personal Data": "5. Phương thức để người dùng truy cập và chỉnh sửa dữ liệu cá nhân",
  "Customers have the right to self-check, update, adjust, or request the deletion of their personal information by logging into their account on the website or contacting the shop directly via hotline/email for support within 24 hours.": "Khách hàng có quyền tự kiểm tra, cập nhật, điều chỉnh hoặc yêu cầu xóa thông tin cá nhân bằng cách đăng nhập tài khoản trên website hoặc liên hệ trực tiếp cửa hàng qua hotline/email để được hỗ trợ trong vòng 24 giờ.",
  "6. Commitment to Protecting Customer Personal Information": "6. Cam kết bảo vệ thông tin cá nhân khách hàng",
  "We are committed to never selling, sharing, or exchanging customers' personal information with any third party, except for providing the name, phone number, and address to the shipping carrier to execute delivery, or upon request by competent legal authorities.": "Chúng tôi cam kết không bán, chia sẻ hoặc trao đổi thông tin cá nhân của khách hàng với bên thứ ba, ngoại trừ việc cung cấp tên, số điện thoại và địa chỉ cho đơn vị vận chuyển hoặc khi có yêu cầu từ cơ quan pháp luật có thẩm quyền.",
  "Customers shopping at Fitfashion can choose one of the following payment methods:": "Khách hàng mua sắm tại Fitfashion có thể chọn một trong các phương thức thanh toán sau:",
  "1. Cash on Delivery (COD)": "1. Thanh toán khi nhận hàng (COD)",
  "Customers pay cash directly to the delivery staff upon receiving and inspecting the package.": "Khách hàng thanh toán tiền mặt trực tiếp cho nhân viên giao hàng sau khi nhận và kiểm tra gói hàng.",
  "2. Bank Transfer": "2. Chuyển khoản ngân hàng",
  "Customers transfer money according to the account details displayed at checkout with the transfer note: [Order ID] + [Phone Number]. The order will be processed immediately once the system records the payment.": "Khách hàng chuyển tiền theo thông tin tài khoản hiển thị tại bước thanh toán với nội dung: [Mã đơn hàng] + [Số điện thoại]. Đơn hàng sẽ được xử lý khi hệ thống ghi nhận thanh toán.",
  "3. Online Payment via Card / E-wallet": "3. Thanh toán trực tuyến qua thẻ / Ví điện tử",
  "Supports domestic ATM cards, international cards (Visa/Mastercard), and e-wallets [MoMo / VNPay / ZaloPay - if applicable].": "Hỗ trợ thẻ ATM nội địa, thẻ quốc tế (Visa/Mastercard) và ví điện tử [MoMo / VNPay / ZaloPay - nếu áp dụng].",
  "Payment Security Commitment": "Cam kết bảo mật thanh toán",
  "All online payment transactions are processed through intermediary payment gateways that meet international security standards. The website does not store customers' card numbers or CVV codes.": "Tất cả giao dịch thanh toán trực tuyến được xử lý qua cổng thanh toán trung gian đáp ứng tiêu chuẩn bảo mật quốc tế. Website không lưu số thẻ hoặc mã CVV của khách hàng.",
  "1. Return/Exchange Period": "1. Thời hạn đổi/trả",
  "Customers are supported with product exchanges within 7 days from the date of successful delivery (based on the shipping carrier's tracking status).": "Khách hàng được hỗ trợ đổi sản phẩm trong vòng 7 ngày kể từ ngày giao hàng thành công (theo trạng thái theo dõi của đơn vị vận chuyển).",
  "2. Eligible Product Conditions": "2. Điều kiện sản phẩm được đổi/trả",
  "Products must still have original tags, labels, and the shop's original packaging intact. Clothing must be unused, unwashed, unironed, free of stains, free of strange odors (perfume, sweat, cigarette smoke, lipstick, makeup, etc.), and undamaged by customer impact. A purchase invoice or order information on the system is required for verification.": "Sản phẩm phải còn nguyên tem, nhãn và bao bì gốc của cửa hàng. Quần áo chưa qua sử dụng, giặt, ủi; không có vết bẩn, mùi lạ (nước hoa, mồ hôi, khói thuốc, son, mỹ phẩm...) và không bị hư hỏng do tác động từ khách hàng. Cần có hóa đơn hoặc thông tin đơn hàng trên hệ thống để xác minh.",
  "Returns/exchanges do not apply to underwear, socks, accessories, or items in promotional discount programs, except in cases of manufacturer defects.": "Không áp dụng đổi/trả đối với đồ lót, tất, phụ kiện hoặc sản phẩm thuộc chương trình khuyến mãi, trừ trường hợp có lỗi từ nhà sản xuất.",
  "3. Return/Exchange Shipping Cost Regulations": "3. Quy định phí vận chuyển khi đổi/trả",
  "100% free two-way shipping if the product has a manufacturing defect (torn, loose stitching, abnormal fading), or if the wrong model, color, or size was delivered compared to the order. Customers cover the shipping fees if they wish to exchange for a different size or model due to personal preference (applicable only to products of equal or higher value than the purchased item).": "Miễn phí 100% vận chuyển hai chiều nếu sản phẩm có lỗi sản xuất (rách, bung chỉ, phai màu bất thường) hoặc giao sai mẫu, màu, size so với đơn hàng. Khách hàng chịu phí vận chuyển nếu muốn đổi size hoặc mẫu do nhu cầu cá nhân (chỉ áp dụng với sản phẩm có giá trị bằng hoặc cao hơn sản phẩm đã mua).",
  "4. Refund Process & Timeline": "4. Quy trình và thời gian hoàn tiền",
  "Customers message their order details via Chatbot or call the hotline [Phone Number] along with an unboxing video and photos of the product for verification. The shop only issues refunds if the product is defective and out of stock for exchange, or if a prepaid order is out of stock. Refunds via bank transfer take 1 - 3 business days from the date the shop receives the returned goods.": "Khách hàng gửi thông tin đơn hàng qua Chatbot hoặc gọi hotline [Số điện thoại], kèm video mở hộp và hình ảnh sản phẩm để xác minh. Cửa hàng chỉ hoàn tiền khi sản phẩm lỗi và hết hàng để đổi, hoặc đơn đã thanh toán trước nhưng hết hàng. Hoàn tiền qua chuyển khoản mất 1–3 ngày làm việc kể từ khi cửa hàng nhận hàng trả.",
  "1. Delivery Scope": "1. Phạm vi giao hàng",
  "Nationwide delivery through reputable shipping partners: Giao Hang Nhanh (GHN), Giao Hang Tiet Kiem (GHTK), and Viettel Post.": "Giao hàng toàn quốc thông qua các đối tác vận chuyển uy tín: Giao Hàng Nhanh (GHN), Giao Hàng Tiết Kiệm (GHTK) và Viettel Post.",
  "2. Estimated Delivery Time": "2. Thời gian giao hàng dự kiến",
  "Inner city [Ho Chi Minh City / Hanoi]: 1 - 2 business days.": "Nội thành [TP. Hồ Chí Minh / Hà Nội]: 1–2 ngày làm việc.",
  "Other provinces and cities: 3 - 5 business days (excluding Sundays and public holidays).": "Các tỉnh, thành phố khác: 3–5 ngày làm việc (không bao gồm Chủ nhật và ngày lễ).",
  "3. Shipping Fees": "3. Phí vận chuyển",
  "Calculated based on the actual rate table of the shipping carrier displayed at checkout.": "Được tính theo bảng giá thực tế của đơn vị vận chuyển và hiển thị tại bước thanh toán.",
  "Free shipping (Freeship) for orders valued at 1,000,000 VND or more.": "Miễn phí vận chuyển cho đơn hàng từ 1.000.000 VNĐ trở lên.",
  "4. Responsibilities Upon Delivery and Receipt": "4. Trách nhiệm khi giao và nhận hàng",
  "The shipping carrier is responsible for providing complete delivery documents (waybill code, delivery note). In case of delivery delays beyond the estimated timeframe, the shop will proactively notify the customer; customers will receive a voucher or discount offer if the delivery is delayed by more than 5 days compared to the initial commitment.": "Đơn vị vận chuyển có trách nhiệm cung cấp đầy đủ chứng từ giao hàng (mã vận đơn, phiếu giao hàng). Nếu giao hàng chậm hơn dự kiến, cửa hàng sẽ chủ động thông báo; khách hàng sẽ nhận voucher hoặc ưu đãi nếu đơn trễ hơn cam kết ban đầu trên 5 ngày.",
  "1. Inspection Regulations (Co-inspection)": "1. Quy định kiểm hàng",
  "The shop encourages customers to visually inspect the package alongside the delivery staff (checking for the correct model, color, size, and quantity).": "Cửa hàng khuyến khích khách hàng kiểm tra trực quan gói hàng cùng nhân viên giao hàng (đúng mẫu, màu sắc, kích cỡ và số lượng).",
  "To ensure maximum protection of rights, please record a continuous, clear unboxing video to serve as evidence for comparison in case of missing items or manufacturing defects.": "Để bảo vệ quyền lợi tốt nhất, vui lòng quay video mở hộp liên tục, rõ nét để làm bằng chứng khi có thiếu hàng hoặc lỗi sản xuất.",
  "2. Service Provision Restrictions": "2. Các trường hợp hạn chế cung cấp dịch vụ",
  "The shop reserves the right to refuse or cancel orders in cases where incorrect delivery information is provided, the customer cannot be contacted after 3 attempts, or the customer has a history of refusing deliveries multiple times without a valid reason.": "Cửa hàng có quyền từ chối hoặc hủy đơn nếu thông tin giao hàng không chính xác, không thể liên hệ khách hàng sau 3 lần hoặc khách có lịch sử từ chối nhận hàng nhiều lần không có lý do chính đáng.",
  "The maximum order quantity per promotional product code is [5] items/customer to ensure fairness for all buyers.": "Số lượng tối đa cho mỗi mã sản phẩm khuyến mãi là [5] sản phẩm/khách hàng để đảm bảo công bằng cho mọi người mua.",
  "3. Note on Product Colors": "3. Lưu ý về màu sắc sản phẩm",
  "The actual color of the clothing may differ by approximately 3% - 5% compared to the images on the website due to lighting conditions during photography and the screen resolution of the viewer's device.": "Màu sắc thực tế của trang phục có thể chênh lệch khoảng 3%–5% so với hình ảnh trên website do điều kiện ánh sáng khi chụp và độ phân giải màn hình thiết bị.",
  "Step 1: Receiving Complaints": "Bước 1: Tiếp nhận khiếu nại",
  "Customers submit feedback via Hotline [Phone Number] or Email [Support Email].": "Khách hàng gửi phản hồi qua Hotline [Số điện thoại] hoặc Email [Email hỗ trợ].",
  "Working hours:": "Giờ làm việc:",
  "8:00 AM - 10:00 PM daily.": "Hằng ngày, từ 8:00 đến 22:00.",
  "Step 2: Verification & Response": "Bước 2: Xác minh và phản hồi",
  "Within 24 business hours of receiving the information, the Customer Service department will contact the customer to verify the order status and propose a specific resolution such as replacement, refund, or supplementary delivery.": "Trong vòng 24 giờ làm việc kể từ khi nhận thông tin, bộ phận Chăm sóc khách hàng sẽ liên hệ để xác minh trạng thái đơn và đề xuất phương án như đổi hàng, hoàn tiền hoặc giao bổ sung.",
  "Step 3: Final Resolution": "Bước 3: Giải quyết cuối cùng",
  "The maximum time to complete complaint handling shall not exceed 3 - 5 business days.": "Thời gian xử lý khiếu nại tối đa không quá 3–5 ngày làm việc.",
  "Step 4: Dispute Resolution": "Bước 4: Giải quyết tranh chấp",
  "All disagreements will be prioritized for resolution through negotiation and mediation in the spirit of protecting consumer rights. If the two parties fail to reach an agreement, the matter will be brought before the competent People's Court in [Province/City where the shop is headquartered] for resolution in accordance with Vietnamese law.": "Mọi bất đồng sẽ được ưu tiên giải quyết thông qua thương lượng và hòa giải nhằm bảo vệ quyền lợi người tiêu dùng. Nếu hai bên không đạt thỏa thuận, vụ việc sẽ được đưa ra Tòa án nhân dân có thẩm quyền tại [Tỉnh/Thành phố nơi cửa hàng đặt trụ sở] theo pháp luật Việt Nam.",
  "Shop with confidence, feel good with Fitfashion!": "Mua sắm tự tin, trải nghiệm thoải mái cùng Fitfashion!",
  "We are here to make every shopping experience feel easy, thoughtful, and personal.": "Chúng tôi mong mỗi trải nghiệm mua sắm của bạn đều dễ dàng, chu đáo và mang dấu ấn cá nhân.",
  "FITFASHION ORDER CARE": "HỖ TRỢ ĐƠN HÀNG FITFASHION",
  "Track your": "Theo dõi",
  "Enter the Order ID from your confirmation screen to check the latest delivery status.": "Nhập Mã đơn hàng trên màn hình xác nhận để kiểm tra trạng thái giao hàng mới nhất.",
  "Order ID": "Mã đơn hàng",
  "Your Order ID is shown after a successful checkout.": "Mã đơn hàng được hiển thị sau khi bạn đặt hàng thành công.",
  "ORDER STATUS": "TRẠNG THÁI ĐƠN HÀNG",
  "Placed on": "Ngày đặt",
  "Payment is awaiting confirmation. Your delivery status will be updated as the order is processed.": "Đơn hàng đang chờ xác nhận thanh toán. Trạng thái giao hàng sẽ được cập nhật khi đơn được xử lý.",
  "Need help with your order?": "Bạn cần hỗ trợ về đơn hàng?",
  "Visit Support & Policies": "Truy cập Hỗ trợ & Chính sách",
  "FITFASHION CUSTOMER CARE": "CHĂM SÓC KHÁCH HÀNG FITFASHION",
  "FAQ &": "Câu hỏi thường gặp &",
  "Help Center.": "Trung tâm hỗ trợ.",
  "Need a hand? Chat with Fitfashion Assistant for quick answers about your shopping experience.": "Bạn cần hỗ trợ? Hãy trò chuyện với Trợ lý Fitfashion để nhận câu trả lời nhanh về trải nghiệm mua sắm.",
  "How can we help you today?": "Hôm nay chúng tôi có thể giúp gì cho bạn?",
  "Our assistant is ready to answer your questions.": "Trợ lý của chúng tôi sẵn sàng giải đáp thắc mắc của bạn.",
  "NEED PERSONAL SUPPORT?": "CẦN HỖ TRỢ TRỰC TIẾP?",
  "We’re here to": "Chúng tôi luôn sẵn sàng",
  "help.": "hỗ trợ bạn.",
  "For further assistance, contact our customer care team directly.": "Để được hỗ trợ thêm, hãy liên hệ trực tiếp với bộ phận chăm sóc khách hàng.",
  "Customer support hours: 8:00 AM – 9:00 PM.": "Giờ hỗ trợ khách hàng: 8:00–21:00.",
  "SAVED FOR LATER": "ĐÃ LƯU ĐỂ XEM SAU",
  "Your": "Danh sách",
  "wishlist.": "yêu thích.",
  "The styles you love, all in one place.": "Những thiết kế bạn yêu thích được lưu tại một nơi.",
  "A little space for your favourites.": "Không gian nhỏ dành cho các món đồ yêu thích.",
  "Save the pieces you love and find them here later.": "Lưu những món đồ bạn thích và tìm lại tại đây sau.",
  "A minimal cream sweater made from knitted cotton, with a relaxed silhouette for an easy everyday look.": "Áo len màu kem tối giản bằng cotton dệt kim, có phom dáng thoải mái phù hợp cho trang phục hằng ngày.",
  "A cream open-collar knit polo made from cotton knit, finished in a relaxed silhouette.": "Áo polo dệt kim màu kem với cổ mở và phom dáng thoải mái.",
  "A white cotton jersey T-shirt with contrasting red trim, cut in a regular fit.": "Áo thun cotton jersey trắng, phối viền đỏ tương phản và phom regular.",
  "A white cotton jersey T-shirt with contrasting blue trim, cut in a regular fit.": "Áo thun cotton jersey trắng, phối viền xanh tương phản và phom regular.",
  "Wide-leg trousers made from cotton twill, with a relaxed shape through the leg.": "Quần ống rộng làm từ vải cotton twill, có phom thoải mái dọc ống quần.",
  "A pastel pink bubble skirt made from a soft cotton-polyester woven fabric, with a voluminous bubble-fit silhouette.": "Chân váy bong bóng hồng pastel làm từ vải dệt cotton-polyester mềm mại, có phom bồng đặc trưng.",
  "Pastel pink wide-leg trousers made from cotton twill, with a clean, wide-leg silhouette.": "Quần ống rộng hồng pastel làm từ cotton twill với phom dáng gọn gàng.",
  "Cream wide-leg trousers made from cotton twill, with a clean, wide-leg silhouette.": "Quần ống rộng màu kem làm từ cotton twill với phom dáng gọn gàng.",
  "A pastel pink Peter Pan collar blouse made from cotton poplin, with a lightly relaxed regular-fit shape.": "Áo blouse hồng pastel cổ Peter Pan làm từ cotton poplin với phom regular hơi thoải mái.",
  "A minimal white Peter Pan blouse made from cotton poplin, with a neat regular-fit silhouette.": "Áo blouse trắng cổ Peter Pan tối giản làm từ cotton poplin với phom regular gọn gàng.",
  "A white Peter Pan collar blouse made from cotton poplin, with a lightly relaxed regular-fit shape.": "Áo blouse trắng cổ Peter Pan làm từ cotton poplin với phom regular hơi thoải mái.",
  "A classic white peplum blouse made from cotton poplin with lace detailing and a peplum silhouette.": "Áo blouse peplum trắng cổ điển làm từ cotton poplin, điểm ren và có dáng peplum.",
  "A minimal pastel pink A-line skirt made from cotton twill, with a gently flared shape.": "Chân váy chữ A hồng pastel tối giản làm từ cotton twill với độ xòe nhẹ.",
  "A minimal cream A-line skirt made from cotton twill, with a gently flared shape.": "Chân váy chữ A màu kem tối giản làm từ cotton twill với độ xòe nhẹ.",
  "Regular-fit cotton twill cargo trousers with belt loops, front slanted pockets and back welt-pocket detailing. The straight legs pair easily with a polo for casual outings or a shirt for a more polished look.": "Quần cargo cotton twill phom regular, có đỉa thắt lưng, túi xéo phía trước và túi viền phía sau. Ống quần thẳng dễ phối với áo polo khi đi chơi hoặc áo sơ mi cho vẻ ngoài chỉn chu.",
  "Regular-fit premium denim jeans with a classic five-pocket design and visible topstitching. The leg shape stays neat toward the hem, making them easy to pair with a polo or an untucked shirt for school and casual outings.": "Quần jeans denim cao cấp phom regular với thiết kế năm túi cổ điển và đường may nổi. Ống quần gọn về phía gấu, dễ phối cùng áo polo hoặc sơ mi không sơ vin khi đi học và đi chơi.",
  "Minimal regular-fit cotton twill trousers with a clean design and visible topstitching. The straight legs pair easily with a polo or an untucked shirt for school and casual outings.": "Quần cotton twill phom regular tối giản với thiết kế gọn gàng và đường may nổi. Ống quần thẳng dễ phối với áo polo hoặc sơ mi không sơ vin khi đi học và đi chơi.",
  "A regular-fit short-sleeved polo made from cotton piqué, with a pointed collar and three-button placket. The contrasting collar adds a subtle accent and pairs easily with cotton twill trousers or jeans.": "Áo polo tay ngắn phom regular làm từ cotton piqué, cổ nhọn và nẹp ba nút. Phần cổ tương phản tạo điểm nhấn nhẹ, dễ phối với quần cotton twill hoặc jeans.",
  "A regular-fit short-sleeved polo made from cotton piqué, with a pointed collar and one-button placket. Contrast collar detailing adds a distinctive accent and pairs easily with cotton twill trousers or jeans.": "Áo polo tay ngắn phom regular làm từ cotton piqué, cổ nhọn và nẹp một nút. Chi tiết cổ tương phản tạo điểm nhấn riêng, dễ phối với quần cotton twill hoặc jeans.",
  "A long-sleeved shirt with a pointed collar, front button fastening, buttoned cuffs and a curved hem. Its regular fit can be tucked into cotton twill trousers for a presentation or worn untucked over jeans for casual outings.": "Áo sơ mi tay dài cổ nhọn, cài nút phía trước, cổ tay cài nút và gấu cong. Phom regular có thể sơ vin cùng quần cotton twill khi thuyết trình hoặc mặc ngoài quần jeans khi đi chơi.",
  "A white blouse with a fine pinstripe pattern and an off-shoulder neckline. The clean stripe detail keeps the look polished, while the open neckline adds a softer, feminine touch. Pair it with tailored trousers or an A-line skirt for a smart-casual outfit.": "Áo blouse trắng kẻ sọc mảnh với thiết kế trễ vai. Họa tiết sọc tạo vẻ chỉn chu, trong khi phần cổ mở mang nét mềm mại, nữ tính. Phối cùng quần âu hoặc chân váy chữ A cho phong cách smart-casual.",
  "A pastel blue blouse with a broad folded collar that frames the neckline and gives the design a fresh, polished look. Pair it with cream tailored trousers or a simple skirt for an easy smart-casual outfit.": "Áo blouse xanh pastel với phần cổ gập bản rộng tạo điểm nhấn quanh cổ và vẻ ngoài tươi mới, chỉn chu. Phối cùng quần âu màu kem hoặc chân váy đơn giản cho phong cách smart-casual.",
  "A white shirt with a contrasting black corset-style waist detail that creates a more defined silhouette. The monochrome contrast gives the classic shirt a structured, statement-making look. Pair it with tailored trousers or a sleek skirt.": "Áo sơ mi trắng với chi tiết eo kiểu corset màu đen tương phản, giúp tạo phom dáng rõ nét. Sự tương phản đơn sắc mang đến vẻ ngoài có cấu trúc và nổi bật. Phối cùng quần âu hoặc chân váy thanh lịch.",
  "A white shirt with a contrasting burgundy corset-style waist detail for a defined silhouette and a rich colour accent. Style it with cream or dark tailored bottoms for a polished, occasion-ready outfit.": "Áo sơ mi trắng với chi tiết eo corset màu burgundy tương phản, tạo phom dáng rõ nét và điểm nhấn màu sắc sang trọng. Phối cùng quần âu màu kem hoặc tối màu cho trang phục chỉn chu khi dự dịp đặc biệt.",
  "A long A-line skirt with front pleats, a flat waistband and a centre-back zipper. The skirt gradually flares toward the hem for fluid movement. Pair it with a tucked-in blouse for workdays or graduation photos.": "Chân váy chữ A dài với ly xếp phía trước, cạp phẳng và khóa kéo giữa thân sau. Váy xòe dần về phía gấu tạo chuyển động mềm mại. Phối cùng blouse sơ vin khi đi làm hoặc chụp ảnh tốt nghiệp.",
  "A long pencil skirt that gently follows the hips, with an overlapping front panel. A back zipper and back slit keep the silhouette neat and allow easier movement. Pair it with a silk blouse for occasions that call for a polished outfit.": "Chân váy bút chì dài ôm nhẹ phần hông, có lớp vải chồng phía trước. Khóa kéo và đường xẻ phía sau giúp phom dáng gọn gàng và dễ di chuyển. Phối cùng blouse lụa cho những dịp cần vẻ ngoài chỉn chu.",
  "A lightly relaxed silk blouse with an asymmetrically tied neck bow, softly gathered shoulders, long sleeves with buttoned cuffs and a curved hem. Tuck it into wide-leg tailored trousers or a pencil skirt for presentations and workdays.": "Áo blouse lụa phom hơi thoải mái với nơ cổ thắt lệch, vai nhún nhẹ, tay dài cổ tay cài nút và gấu cong. Sơ vin cùng quần âu ống rộng hoặc chân váy bút chì khi thuyết trình và đi làm.",
  "High-waisted tailored trousers with front pleats, belt loops and wide straight legs. A buttoned welt-pocket detail sits at the back. Style them with the bow blouse for a polished office or presentation look.": "Quần âu cạp cao có ly phía trước, đỉa thắt lưng và ống rộng thẳng. Phía sau có chi tiết túi viền cài nút. Phối cùng blouse thắt nơ để có vẻ ngoài chỉn chu khi đi làm hoặc thuyết trình.",
  "This product is out of stock, so virtual try-on is currently unavailable.": "Sản phẩm này hiện đã hết hàng nên tạm thời không thể thử đồ.",
};

const entries = Object.entries(vietnamese).sort((a, b) => b[0].length - a[0].length);
const textRecords = new WeakMap<Text, { original: string; rendered: string }>();
const attributeRecords = new WeakMap<Element, Map<string, { original: string; rendered: string }>>();
const fontRecords = new WeakMap<HTMLElement, number>();

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
}

function translateText(source: string, locale: Locale) {
  if (locale === 'en') return source;
  const leading = source.match(/^\s*/)?.[0] ?? '';
  const trailing = source.match(/\s*$/)?.[0] ?? '';
  const core = source.slice(leading.length, source.length - trailing.length);
  if (!core) return source;
  if (vietnamese[core]) return leading + vietnamese[core] + trailing;

  let translated = core;
  for (const [english, vietnameseText] of entries) {
    if (english.length <= 2) continue;
    const pattern = /\s/.test(english)
      ? new RegExp(escapeRegExp(english), 'gi')
      : new RegExp('\\b' + escapeRegExp(english) + '\\b', 'gi');
    translated = translated.replace(pattern, vietnameseText);
  }
  return leading + translated + trailing;
}

function hasDirectText(element: Element) {
  return Array.from(element.childNodes).some(
    (node) => node.nodeType === Node.TEXT_NODE && Boolean(node.textContent?.trim())
  );
}

function isHeadingOrLogo(element: Element) {
  return Boolean(element.closest('h1,h2,h3,h4,h5,h6,.brand,.brand-logo,[data-preserve-font-size="true"]'));
}

function applyFontScale(root: HTMLElement) {
  const elements = Array.from(root.querySelectorAll<HTMLElement>('*'));
  const scaleTargets: Array<{ element: HTMLElement; originalSize: number }> = [];

  // Read every original size before applying any inline overrides, so nested
  // labels, spans and controls are each doubled once instead of compounding.
  for (const element of elements) {
    if (isHeadingOrLogo(element)) continue;
    const tag = element.tagName;
    const isFormControl = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    if (!isFormControl && !hasDirectText(element)) continue;
    if (tag === 'OPTION' || tag === 'SCRIPT' || tag === 'STYLE' || tag === 'SVG') continue;
    const originalSize = fontRecords.get(element) ?? Number.parseFloat(window.getComputedStyle(element).fontSize);
    if (!Number.isFinite(originalSize) || originalSize <= 0) continue;
    fontRecords.set(element, originalSize);
    scaleTargets.push({ element, originalSize });
  }

  for (const { element, originalSize } of scaleTargets) {
    element.style.fontSize = (originalSize * 2) + 'px';
  }
}

function applyLocale(root: HTMLElement, locale: Locale) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let current = walker.nextNode();
  while (current) {
    const node = current as Text;
    const value = node.data;
    const record = textRecords.get(node);
    const original = record && value === record.rendered ? record.original : value;
    const rendered = translateText(original, locale);
    if (value !== rendered) node.data = rendered;
    textRecords.set(node, { original, rendered });
    current = walker.nextNode();
  }

  root.querySelectorAll('[placeholder],[aria-label],[alt],[title]').forEach((element) => {
    const records = attributeRecords.get(element) ?? new Map();
    for (const name of ['placeholder', 'aria-label', 'alt', 'title']) {
      if (!element.hasAttribute(name)) continue;
      const value = element.getAttribute(name) ?? '';
      const previous = records.get(name);
      const original = previous && value === previous.rendered ? previous.original : value;
      const rendered = translateText(original, locale);
      if (value !== rendered) element.setAttribute(name, rendered);
      records.set(name, { original, rendered });
    }
    attributeRecords.set(element, records);
  });
  applyFontScale(root);
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en');
  const rootRef = useRef<HTMLDivElement>(null);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    try { window.localStorage.setItem('fitfashion-locale', next); } catch { /* storage may be unavailable */ }
  };

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem('fitfashion-locale');
      if (stored === 'en' || stored === 'vi') setLocaleState(stored);
    } catch { /* use English by default */ }
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    document.documentElement.lang = locale;
    applyLocale(root, locale);
    const observer = new MutationObserver(() => applyLocale(root, locale));
    observer.observe(root, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['placeholder', 'aria-label', 'alt', 'title']
    });
    return () => observer.disconnect();
  }, [locale]);

  const value = useMemo(() => ({ locale, setLocale }), [locale]);
  return (
    <LocaleContext.Provider value={value}>
      <div id="fitfashion-locale-root" ref={rootRef}>{children}</div>
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}