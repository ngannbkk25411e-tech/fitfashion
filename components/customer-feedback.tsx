type Feedback = {
  quote: string;
  customer: string;
  language: "vi" | "en";
};

// Vietnamese customers leave feedback in Vietnamese; international customers
// keep their original English comments in both storefront language modes.
const feedback: Feedback[] = [
  {
    language: "vi",
    quote: "Website mua sắm này thực sự ấn tượng :0",
    customer: "Nguyễn Minh Anh",
  },
  {
    language: "vi",
    quote: "Mình từng mua quần áo trên các sàn thương mại điện tử khác nhưng thường không biết khi mặc lên sẽ vừa vặn như thế nào. Ảnh sản phẩm đôi khi bị chỉnh sáng quá mức nên màu sắc ngoài đời trông khác. Tính năng thử đồ ảo của website này thực sự hữu ích.",
    customer: "Trần Gia Hân",
  },
  {
    language: "en",
    quote: "Thanks to Thuy for recommending this website. I'm going to keep using it for life!",
    customer: "Emma Wilson",
  },
  {
    language: "vi",
    quote: "Rất tốt — mình đã mua sắm ở đây vài lần và đều hài lòng với những món đồ đã mua.",
    customer: "Lê Quốc Bảo",
  },
  {
    language: "vi",
    quote: "Đây là một cửa hàng trực tuyến, nhưng các tính năng thực sự sáng tạo và hữu ích. Mình hy vọng sẽ có thêm nhiều cửa hàng tham gia để khách hàng có thêm nhiều lựa chọn.",
    customer: "Phạm Khánh Linh",
  },
  {
    language: "en",
    quote: "I bought a scarf for Tai on another marketplace, but it was too thin to cover his double chin. Here, I can simply upload a photo to see how it looks. So cool!",
    customer: "Alex Morgan",
  },
  {
    language: "en",
    quote: "The features are so cool that my phone can barely handle the website, so here's a one-star review!",
    customer: "Daniel Brooks",
  },
  {
    language: "vi",
    quote: "Các tính năng hay đến mức điện thoại của tôi gần như không tải nổi website, nên tôi để lại đánh giá một sao!",
    customer: "Võ Đức Anh",
  },
  {
    language: "en",
    quote: "I hope you launch an app too! It would make shopping even more convenient.",
    customer: "Olivia Parker",
  },
];

export function CustomerFeedback() {
  return (
    <div className="quote-grid">
      {feedback.map((item) => (
        <blockquote key={item.customer} lang={item.language}>
          “{item.quote}”
          <b>— {item.customer}</b>
        </blockquote>
      ))}
    </div>
  );
}
