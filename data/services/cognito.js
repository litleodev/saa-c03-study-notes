// Cognito — Amazon Cognito. Schema: xem data/README.md
SAA.add("service", {
  "id": "cognito",
  "name": "Cognito",
  "fullName": "Amazon Cognito",
  "priority": 2,
  "summary": "Quản lý danh tính người dùng cuối cho ứng dụng web và mobile.",
  "sections": [
    {
      "title": "User Pool và Identity Pool",
      "items": [
        {
          "label": "Người dùng cuối dùng Cognito, không dùng IAM",
          "text": "IAM user/role dành cho nhân viên và dịch vụ trong tổ chức. Ứng dụng có hàng triệu người dùng thì quản lý bằng Cognito, không tạo IAM user cho từng người."
        },
        {
          "label": "User Pools",
          "text": "đăng ký và đăng nhập, MFA, đăng nhập bằng mạng xã hội (Google, Facebook) hoặc SAML; trả về JWT token. Tích hợp với ALB và API Gateway."
        },
        {
          "label": "Identity Pools",
          "text": "đổi danh tính (từ User Pool, mạng xã hội, hoặc khách ẩn danh) lấy <b>credential AWS tạm thời</b> để truy cập trực tiếp S3, DynamoDB..."
        },
        {
          "label": "User Pool chỉ xác thực, không cấp quyền AWS",
          "text": "User Pool trả JWT để app biết user là ai. Muốn user gọi thẳng S3/DynamoDB thì phải đổi qua Identity Pool lấy credential tạm thời (gắn IAM role)."
        }
      ]
    },
    {
      "title": "Tích hợp và phân quyền theo user",
      "items": [
        {
          "label": "Mỗi user chỉ truy cập dữ liệu của mình",
          "text": "IAM role của Identity Pool dùng policy variable <b>${cognito-identity.amazonaws.com:sub}</b> trong Resource (ví dụ prefix S3 bucket/${cognito-identity.amazonaws.com:sub}/*). Client ghi thẳng S3 bằng credential tạm thời, không cần Lambda proxy cho mỗi lần upload. App ở private subnet thì thêm S3 Gateway Endpoint."
        },
        {
          "label": "ALB + Cognito",
          "text": "listener rule của ALB có action <b>authenticate-cognito</b>: ALB tự chuyển user sang trang đăng nhập của User Pool rồi mới forward request, app server không phải tự viết logic đăng nhập."
        }
      ]
    }
  ],
  "tips": [
    {"q": "Hàng triệu người dùng của ứng dụng", "a": "<b>Cognito</b>, không tạo IAM user."},
    {"q": "Ứng dụng mobile cần đăng ký/đăng nhập người dùng", "a": "<b>Cognito User Pools</b>."},
    {
      "q": "Người dùng mobile upload thẳng lên S3 với quyền hạn chế",
      "a": "<b>Cognito Identity Pools</b>."
    },
    {
      "q": "Mỗi user chỉ đọc/ghi tài liệu của mình trên S3",
      "a": "<b>User Pool + Identity Pool</b>, IAM role dùng <b>${cognito-identity.amazonaws.com:sub}</b> (+ S3 Gateway Endpoint nếu app ở private subnet). Loại bucket policy kiểm tra custom header, Lambda proxy."
    },
    {"text": "Bucket policy kiểm tra custom HTTP header không an toàn vì client tự đặt header được."},
    {
      "q": "Đưa xác thực ra khỏi app server, ít công nhất",
      "a": "<b>ALB + Cognito User Pools</b> (authenticate action). Loại CloudFront + Cognito, Identity Pools."
    },
    {"text": "<b>CloudFront không tích hợp trực tiếp</b> với Cognito; muốn xác thực ở CloudFront phải tự viết Lambda@Edge."}
  ],
  "compare": [
    {
      "name": "IAM",
      "diff": "Cho nhân viên và dịch vụ trong tổ chức, không dành cho người dùng cuối."
    }
  ]
});
