// Cognito — Amazon Cognito. Schema: xem data/README.md
SAA.add("service", {
  "id": "cognito",
  "name": "Cognito",
  "fullName": "Amazon Cognito",
  "priority": 2,
  "summary": "Dịch vụ quản lý danh tính cho người dùng cuối của ứng dụng web và mobile: lo việc đăng ký, đăng nhập, và cấp credential AWS tạm thời để người dùng truy cập tài nguyên AWS.",
  "sections": [
    {
      "title": "Khái niệm nền",
      "items": [
        {
          "label": "Cognito",
          "text": "<b>Dịch vụ danh tính cho người dùng cuối</b> (khách hàng dùng ứng dụng web, mobile của bạn), gồm hai thành phần là User Pool và Identity Pool.",
          "list": [
            "Cognito khác <a href=\"#iam\">IAM</a> ở đối tượng phục vụ: IAM user/role dành cho nhân viên và dịch vụ trong tổ chức; Cognito dành cho người dùng của ứng dụng.",
            "Ứng dụng có hàng triệu người dùng thì quản lý họ bằng Cognito, không tạo IAM user cho từng người."
          ]
        },
        {
          "label": "Authentication và authorization",
          "text": "Hai việc khác nhau (định nghĩa chung ở <a href=\"#iam\">IAM</a>) mà hai thành phần của Cognito đảm nhận riêng.",
          "children": [
            {
              "label": "Authentication",
              "text": "<b>Xác thực</b>: kiểm tra người dùng là ai (đăng nhập). Đây là việc của User Pool."
            },
            {
              "label": "Authorization",
              "text": "<b>Phân quyền</b>: quyết định người dùng được làm gì. Với tài nguyên AWS, đây là việc của Identity Pool cùng IAM role."
            }
          ]
        },
        {
          "label": "Identity provider (IdP)",
          "text": "<b>Hệ thống giữ tài khoản và xác thực người dùng</b>. Cognito User Pool tự nó là một IdP, đồng thời nhận được danh tính từ IdP bên ngoài: mạng xã hội (Google, Facebook) hoặc IdP doanh nghiệp qua SAML (chuẩn trao đổi thông tin xác thực). Đăng nhập qua IdP bên ngoài như vậy gọi là <b>federation</b>."
        },
        {
          "label": "JWT",
          "text": "<b>JSON Web Token</b>: một chuỗi có chữ ký số, chứa thông tin về người dùng đã đăng nhập (là ai, token hết hạn khi nào). Ứng dụng và các dịch vụ như ALB, API Gateway kiểm tra chữ ký của token để tin người dùng đã được xác thực, không cần hỏi lại mật khẩu. JWT chứng minh danh tính với ứng dụng, <b>không phải</b> credential AWS. Bên nhận kiểm tra chữ ký và các thông tin trong token: <b>issuer</b> (bên cấp), <b>audience</b> (bên được dùng), <b>scope</b> (phạm vi quyền)."
        },
        {
          "label": "Credential AWS tạm thời",
          "text": "Bộ khóa <b>tự hết hạn</b> do STS (Security Token Service, dịch vụ cấp credential tạm thời) cấp, mang quyền của một IAM role. Có credential này thì client gọi trực tiếp được dịch vụ AWS như S3, DynamoDB."
        }
      ]
    },
    {
      "title": "User Pool và Identity Pool",
      "items": [
        {
          "label": "User Pool",
          "text": "<b>Thư mục người dùng</b> của ứng dụng, lo việc đăng ký và đăng nhập. Sau khi đăng nhập thành công, User Pool trả về <b>JWT token</b> để ứng dụng biết người dùng là ai.",
          "list": [
            "Hỗ trợ MFA (xác thực nhiều yếu tố), đăng nhập bằng mạng xã hội (Google, Facebook) hoặc SAML.",
            "Tích hợp với ALB và API Gateway.",
            "User Pool <b>chỉ xác thực</b>, không cấp quyền AWS: JWT không dùng để gọi thẳng S3/DynamoDB được."
          ]
        },
        {
          "label": "Identity Pool",
          "text": "Thành phần <b>đổi danh tính lấy credential AWS tạm thời</b>: nhận danh tính đã xác thực (từ User Pool, mạng xã hội) hoặc khách ẩn danh, rồi cấp credential tạm thời gắn với một IAM role để truy cập trực tiếp S3, DynamoDB...",
          "list": [
            "Quyền của người dùng do <b>IAM role</b> của Identity Pool quyết định.",
            "Người dùng đăng nhập bằng User Pool muốn gọi thẳng S3/DynamoDB thì phải đổi JWT qua Identity Pool để lấy credential tạm thời."
          ],
          "children": [
            {
              "label": "Khách ẩn danh",
              "text": "Người dùng <b>chưa đăng nhập</b> (unauthenticated identity). Identity Pool vẫn cấp được credential tạm thời cho họ."
            },
            {
              "label": "Policy variable cognito-identity.amazonaws.com:sub",
              "text": "<b>Biến trong IAM policy</b>, khi đánh giá quyền được thay bằng ID riêng của từng người dùng trong Identity Pool. Đặt biến <b>${cognito-identity.amazonaws.com:sub}</b> vào Resource (ví dụ prefix S3 bucket/${cognito-identity.amazonaws.com:sub}/*) thì một IAM role dùng chung vẫn giới hạn được mỗi người dùng chỉ truy cập dữ liệu của chính mình. Client ghi thẳng lên S3 bằng credential tạm thời, không cần Lambda proxy cho mỗi lần upload."
            }
          ]
        },
        {
          "type": "table",
          "label": "So sánh User Pool và Identity Pool",
          "columns": ["Tiêu chí", "User Pool", "Identity Pool"],
          "rows": [
            ["Vai trò", "Xác thực (authentication): đăng ký, đăng nhập", "Phân quyền tới AWS (authorization)"],
            ["Trả về", "JWT token", "Credential AWS tạm thời, gắn IAM role"],
            ["Dùng kết quả để", "Ứng dụng, ALB, API Gateway biết người dùng là ai", "Client gọi trực tiếp S3, DynamoDB..."],
            ["Nguồn danh tính", "Tài khoản trong pool, mạng xã hội, SAML", "User Pool, mạng xã hội, khách ẩn danh"]
          ]
        }
      ]
    },
    {
      "title": "Tích hợp",
      "items": [
        {
          "label": "ALB + Cognito",
          "text": "Tính năng xác thực có sẵn của ALB (Application Load Balancer): listener rule có action <b>authenticate-cognito</b>. ALB tự chuyển người dùng sang trang đăng nhập của User Pool rồi mới forward request, nên app server không phải tự viết logic đăng nhập."
        },
        {
          "label": "API Gateway + Cognito",
          "text": "API Gateway tích hợp với User Pool: API kiểm tra JWT token do User Pool cấp trước khi cho request đi tiếp vào backend."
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
