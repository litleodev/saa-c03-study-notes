// Amplify & Device Farm — AWS Amplify / AWS Device Farm. Schema: xem data/README.md
SAA.add("service", {
  "id": "amplify",
  "name": "Amplify & Device Farm",
  "fullName": "AWS Amplify / AWS Device Farm",
  "priority": 1,
  "summary": "Hai dịch vụ cho đội làm web và mobile: Amplify giúp xây và host ứng dụng full-stack nhanh mà không tự ghép từng dịch vụ AWS; Device Farm cho kiểm thử ứng dụng trên thiết bị thật do AWS host.",
  "sections": [
    {
      "title": "Amplify",
      "items": [
        {
          "label": "Amplify",
          "text": "Bộ công cụ và dịch vụ để <b>xây và host ứng dụng web, mobile full-stack</b>: frontend lẫn backend (đăng nhập, API, lưu trữ) được tạo sẵn bằng các dịch vụ AWS bên dưới.",
          "children": [
            {
              "label": "Amplify Hosting",
              "text": "Dịch vụ <b>host web tĩnh và web SSR</b> (Server-Side Rendering, render trang phía server, ví dụ Next.js) kèm <b>CI/CD từ Git</b>: push code là tự build và deploy.",
              "list": [
                "Phân phối qua CloudFront, có sẵn custom domain, HTTPS và môi trường preview cho từng branch hoặc pull request."
              ]
            },
            {
              "label": "Amplify backend",
              "text": "Phần <b>backend được tạo từ code hoặc CLI</b>, bên dưới là các dịch vụ AWS quen thuộc.",
              "list": [
                "Đăng nhập: <b>Cognito</b>. API: <b>AppSync</b> (GraphQL) hoặc API Gateway + Lambda. Dữ liệu: <b>DynamoDB</b>. File: <b>S3</b>."
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Device Farm",
      "items": [
        {
          "label": "Device Farm",
          "text": "Dịch vụ <b>kiểm thử ứng dụng mobile và web trên thiết bị thật</b> (điện thoại, máy tính bảng Android/iOS và trình duyệt desktop) do AWS host.",
          "list": [
            "Chạy test tự động (Appium, Espresso, XCTest...) <b>song song trên nhiều thiết bị</b>, hoặc điều khiển thiết bị từ xa để test thủ công.",
            "Kết quả gồm log, ảnh chụp màn hình, video và số liệu hiệu năng của từng thiết bị."
          ]
        }
      ]
    }
  ],
  "tips": [
    {
      "q": "Đội frontend muốn deploy web React/Next.js với CI/CD từ Git, ít vận hành nhất",
      "a": "<b>Amplify Hosting</b>. Tự dựng S3 + CloudFront + CodePipeline cũng làm được nhưng phải cấu hình nhiều hơn và không hỗ trợ SSR sẵn."
    },
    {
      "q": "Test ứng dụng mobile trên nhiều loại điện thoại thật mà không mua thiết bị",
      "a": "<b>Device Farm</b>."
    }
  ],
  "compare": [
    {
      "name": "S3 + CloudFront",
      "diff": "Tự dựng host web tĩnh và tự cấu hình CI/CD. Amplify Hosting gói sẵn tất cả, hỗ trợ cả SSR."
    },
    {
      "name": "Elastic Beanstalk",
      "diff": "Chạy ứng dụng web phía server trên EC2. Amplify thiên về frontend kèm backend serverless."
    }
  ]
});
