// API Gateway — Amazon API Gateway. Schema: xem data/README.md
SAA.add("service", {
  "id": "apigw",
  "name": "API Gateway",
  "fullName": "Amazon API Gateway",
  "priority": 2,
  "summary": "Tạo, bảo vệ và quản lý API được host hoàn toàn bởi AWS; thường đi cùng Lambda.",
  "sections": [
    {
      "title": "Loại API và endpoint",
      "items": [
        {
          "type": "table",
          "label": "Loại API",
          "columns": ["Loại", "Đặc điểm", "Dùng khi", "Phân biệt"],
          "rows": [
            ["REST API", "Đầy đủ tính năng: API key, usage plan, caching, WAF, biến đổi request/response, private endpoint.", "Cần quản lý API cho nhiều khách hàng, hoặc cần một trong các tính năng bên trái.", "Đắt hơn HTTP API."],
            ["HTTP API", "Bản gọn, chủ yếu chuyển request tới Lambda hoặc HTTP backend. Có sẵn xác thực JWT.", "API đơn giản, ưu tiên chi phí thấp và độ trễ thấp.", "<b>Không có</b> API key, usage plan, caching, WAF."],
            ["WebSocket API", "Giữ kết nối hai chiều, server chủ động gửi được cho client.", "Chat, thông báo, dashboard thời gian thực.", "REST và HTTP API chỉ trả lời khi client hỏi."]
          ]
        },
        {
          "type": "table",
          "label": "Endpoint type",
          "columns": ["Loại", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["Edge-optimized", "Request vào edge location gần nhất rồi đi qua mạng AWS tới region.", "Người dùng ở khắp thế giới.", "Mặc định của REST API. API vẫn chỉ nằm ở một region, và không cache tại edge."],
            ["Regional", "Request đi thẳng tới region.", "Người dùng cùng region, hoặc muốn tự đặt CloudFront phía trước.", "Tự quản lý được CloudFront (cache, WAF)."],
            ["Private", "Chỉ gọi được từ trong VPC, qua Interface VPC Endpoint.", "API nội bộ.", "Không truy cập được từ internet."]
          ]
        },
        {
          "label": "Tích hợp backend",
          "list": [
            "Tích hợp trực tiếp với Lambda, HTTP backend, và các dịch vụ AWS (ví dụ ghi vào SQS, Kinesis).",
            "Timeout tích hợp mặc định 29 giây (hiện nay: REST API loại Regional/Private có thể xin tăng quá 29 giây)."
          ]
        }
      ]
    },
    {
      "title": "Xác thực và kiểm soát truy cập",
      "items": [
        {
          "type": "table",
          "label": "Xác thực",
          "columns": ["Cách", "Cách hoạt động", "Dùng khi"],
          "rows": [
            ["IAM", "Client ký request bằng credential AWS.", "Dịch vụ hoặc account AWS gọi lẫn nhau."],
            ["Cognito User Pools", "Client gửi JWT nhận được sau khi đăng nhập Cognito.", "Người dùng của ứng dụng web/mobile."],
            ["Lambda authorizer", "Lambda của bạn tự kiểm tra token hoặc header.", "Đã có hệ thống đăng nhập riêng, hoặc logic phân quyền đặc biệt."],
            ["JWT authorizer (chỉ HTTP API)", "API Gateway tự kiểm tra JWT (issuer, audience, scope) từ IdP OIDC/OAuth2 bất kỳ: Cognito, Auth0, Okta. Không cần viết code.", "IdP bên thứ ba, không muốn viết Lambda authorizer. WebSocket API không có loại này (chỉ xác thực lúc $connect bằng Lambda authorizer hoặc IAM)."]
          ]
        },
        {
          "label": "Resource policy",
          "text": "JSON policy gắn vào API, cho phép hoặc chặn theo source IP/CIDR (aws:SourceIp), VPC/VPC endpoint (aws:SourceVpce) hoặc account. Private API chỉ gọi được qua Interface VPC Endpoint, thường kèm resource policy giới hạn aws:SourceVpce."
        },
        {
          "label": "Không có Security Group",
          "text": "API Gateway là managed service, <b>không nằm trong subnet và không có Security Group</b>."
        }
      ]
    },
    {
      "title": "Giới hạn request và caching",
      "items": [
        {
          "label": "Throttling",
          "text": "giới hạn số request mỗi giây để bảo vệ backend. Vượt mức thì trả lỗi 429. Throttling <b>từ chối bớt</b> request chứ không tăng năng lực xử lý."
        },
        {
          "label": "Usage plans + API keys",
          "text": "đặt giới hạn tốc độ và hạn mức riêng cho từng khách hàng. API key chỉ để nhận diện khách hàng, <b>không phải cơ chế xác thực</b>."
        },
        {
          "label": "Caching",
          "text": "bật theo từng <b>stage</b>, lưu response theo TTL (mặc định 300 giây, tối đa <b>3600 giây</b>, TTL = 0 là tắt cache) để đỡ gọi backend. Có phí theo dung lượng cache. ALB và Lambda không có tính năng cache response có sẵn."
        }
      ]
    }
  ],
  "tips": [
    {"q": "API serverless", "a": "<b>API Gateway + Lambda</b>."},
    {"q": "API đơn giản gọi Lambda, chi phí thấp nhất", "a": "<b>HTTP API</b>."},
    {"q": "Chat hoặc cập nhật thời gian thực hai chiều", "a": "<b>WebSocket API</b>."},
    {"q": "API chỉ cho phép gọi từ trong VPC", "a": "<b>Private endpoint</b>."},
    {"q": "Xác thực người dùng ứng dụng mobile", "a": "<b>Cognito User Pools authorizer</b>."},
    {
      "q": "IdP OIDC bên thứ ba, kiểm tra JWT/scope native, rẻ, độ trễ thấp",
      "a": "<b>HTTP API + JWT authorizer</b>. Loại REST API + Lambda authorizer, WebSocket API."
    },
    {
      "q": "Chỉ cho dải IP tin cậy gọi API, ít công sức",
      "a": "<b>resource policy</b> (aws:SourceIp). Đáp án sửa Security Group của API Gateway → sai."
    },
    {
      "q": "Đề yêu cầu scale theo tải, đáp án bật throttling",
      "a": "sai: throttling từ chối bớt request chứ không tăng năng lực xử lý."
    },
    {"q": "Giới hạn số request cho từng khách hàng", "a": "<b>Usage plans + API keys</b>."},
    {"q": "Giảm tải backend cho request lặp lại", "a": "bật <b>caching</b> ở API Gateway."},
    {
      "q": "API read-heavy, dữ liệu ít đổi, chấp nhận hơi cũ, giảm chi phí DB, ít thay đổi nhất",
      "a": "<b>API Gateway caching</b>. Loại Aurora Read Replicas, chuyển sang ALB, “Lambda in-memory caching”."
    }
  ],
  "compare": [
    {
      "name": "ALB",
      "diff": "Cũng gọi được Lambda và routing theo path, nhưng không có API key, hạn mức theo khách hàng hay caching."
    },
    {
      "name": "AppSync",
      "diff": "API kiểu GraphQL: client tự chọn trường dữ liệu cần lấy, có sẵn cập nhật thời gian thực."
    }
  ]
});
