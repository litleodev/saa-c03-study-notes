// API Gateway — Amazon API Gateway. Schema: xem data/README.md
SAA.add("service", {
  "id": "apigw",
  "name": "API Gateway",
  "fullName": "Amazon API Gateway",
  "priority": 2,
  "summary": "Dịch vụ do AWS quản lý hoàn toàn để tạo, công bố, bảo vệ và quản lý API. Nó đứng trước backend (Lambda, HTTP server, dịch vụ AWS khác), nhận request của client rồi lo phần xác thực, giới hạn tốc độ và cache trước khi chuyển request cho backend.",
  "sections": [
    {
      "title": "API và các loại API",
      "items": [
        {
          "label": "API",
          "text": "<b>Application Programming Interface</b>: giao diện để một chương trình gọi chức năng của chương trình khác. Với web và mobile, API thường là một tập URL mà client gửi request HTTP tới và nhận về dữ liệu (thường là JSON)."
        },
        {
          "label": "API Gateway",
          "text": "Dịch vụ <b>managed</b> (AWS vận hành toàn bộ hạ tầng) làm <b>cổng vào cho API</b>: client gọi vào API Gateway, API Gateway kiểm tra request rồi chuyển cho backend và trả response về.",
          "list": [
            "API được host hoàn toàn bởi AWS, tự scale theo lượng request, không có server nào để bạn quản lý.",
            "API Gateway <b>không nằm trong subnet và không có Security Group</b>; việc kiểm soát ai được gọi API do authorizer và resource policy đảm nhận.",
            "Thường đi cùng <a href=\"#lambda\">Lambda</a> để tạo API serverless (không quản lý server)."
          ],
          "children": [
            {
              "label": "Stage",
              "text": "Một <b>bản triển khai có tên của API</b>, ví dụ dev, prod. Mỗi stage có URL riêng và thiết lập riêng (cache, throttling)."
            }
          ]
        },
        {
          "label": "Loại API",
          "text": "API Gateway có ba loại API, khác nhau về kiểu giao tiếp và bộ tính năng.",
          "children": [
            {
              "label": "REST API",
              "text": "API kiểu <b>request/response qua HTTP</b> (client hỏi, server trả lời), và là loại <b>đầy đủ tính năng nhất</b> của API Gateway: API key, usage plan, caching, WAF, biến đổi request/response, private endpoint. Hợp khi cần quản lý API cho nhiều khách hàng hoặc cần một trong các tính năng đó. Đắt hơn HTTP API."
            },
            {
              "label": "HTTP API",
              "text": "<b>Bản gọn</b> của REST API, cũng theo kiểu request/response, chủ yếu chuyển request tới Lambda hoặc HTTP backend. Có sẵn xác thực JWT. Chi phí và độ trễ thấp hơn REST API, nhưng <b>không có</b> API key, usage plan, caching, WAF. Hợp với API đơn giản."
            },
            {
              "label": "WebSocket API",
              "text": "API dùng <b>WebSocket</b>, một giao thức giữ <b>kết nối hai chiều lâu dài</b> giữa client và server, nên server chủ động gửi được dữ liệu cho client. REST API và HTTP API thì chỉ trả lời khi client hỏi. Thường dùng cho chat, thông báo, dashboard thời gian thực."
            },
            {
              "type": "table",
              "label": "So sánh REST API, HTTP API và WebSocket API",
              "columns": ["Loại", "Đặc điểm", "Thường dùng cho", "Phân biệt"],
              "rows": [
                ["REST API", "Đầy đủ tính năng: API key, usage plan, caching, WAF, biến đổi request/response, private endpoint.", "Quản lý API cho nhiều khách hàng, hoặc cần một trong các tính năng bên trái.", "Đắt hơn HTTP API."],
                ["HTTP API", "Bản gọn, chủ yếu chuyển request tới Lambda hoặc HTTP backend. Có sẵn xác thực JWT.", "API đơn giản, ưu tiên chi phí thấp và độ trễ thấp.", "<b>Không có</b> API key, usage plan, caching, WAF."],
                ["WebSocket API", "Giữ kết nối hai chiều, server chủ động gửi được cho client.", "Chat, thông báo, dashboard thời gian thực.", "REST và HTTP API chỉ trả lời khi client hỏi."]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Endpoint và tích hợp backend",
      "items": [
        {
          "label": "Endpoint type",
          "text": "Thiết lập quyết định <b>client đi vào API bằng đường nào</b>. Có ba loại.",
          "children": [
            {
              "label": "Edge-optimized",
              "text": "Request đi vào <b>edge location</b> (điểm hiện diện của AWS gần người dùng) gần nhất, rồi đi qua mạng AWS tới Region chứa API. Hợp khi người dùng ở khắp thế giới. Đây là mặc định của REST API. API vẫn chỉ nằm ở một Region, và không cache tại edge."
            },
            {
              "label": "Regional",
              "text": "Request đi <b>thẳng tới Region</b> chứa API. Hợp khi người dùng ở cùng Region, hoặc khi muốn tự đặt <a href=\"#cloudfront\">CloudFront</a> phía trước để tự quản lý cache và WAF."
            },
            {
              "label": "Private",
              "text": "API <b>chỉ gọi được từ trong VPC</b>, qua <a href=\"#vpc\">Interface VPC Endpoint</a>, không truy cập được từ internet. Dùng cho API nội bộ."
            },
            {
              "type": "table",
              "label": "So sánh Edge-optimized, Regional và Private",
              "columns": ["Loại", "Cách hoạt động", "Thường dùng cho", "Phân biệt"],
              "rows": [
                ["Edge-optimized", "Request vào edge location gần nhất rồi đi qua mạng AWS tới region.", "Người dùng ở khắp thế giới.", "Mặc định của REST API. API vẫn chỉ nằm ở một region, và không cache tại edge."],
                ["Regional", "Request đi thẳng tới region.", "Người dùng cùng region, hoặc muốn tự đặt CloudFront phía trước.", "Tự quản lý được CloudFront (cache, WAF)."],
                ["Private", "Chỉ gọi được từ trong VPC, qua Interface VPC Endpoint.", "API nội bộ.", "Không truy cập được từ internet."]
              ]
            }
          ]
        },
        {
          "label": "Integration",
          "text": "<b>Phần nối API với backend</b>: với mỗi route hoặc method, integration quy định API Gateway chuyển request tới đâu.",
          "list": [
            "Tích hợp trực tiếp với Lambda, HTTP backend, và các dịch vụ AWS (ví dụ ghi thẳng vào SQS, Kinesis).",
            "Timeout tích hợp mặc định 29 giây (hiện nay: REST API loại Regional/Private có thể xin tăng quá 29 giây)."
          ]
        }
      ]
    },
    {
      "title": "Xác thực và kiểm soát truy cập",
      "items": [
        {
          "label": "JWT",
          "text": "<b>JSON Web Token</b>: token có chữ ký số do hệ thống đăng nhập cấp sau khi người dùng đăng nhập; API Gateway kiểm tra token để biết người gọi là ai. Chi tiết ở <a href=\"#cognito\">Cognito</a>."
        },
        {
          "label": "Xác thực",
          "text": "Các cơ chế để API Gateway <b>xác định người gọi là ai và có được gọi hay không</b>, trước khi request tới backend.",
          "children": [
            {
              "label": "IAM authorization",
              "text": "Client <b>ký request bằng credential AWS</b>, API Gateway dùng IAM để kiểm tra quyền. Thường dùng khi dịch vụ hoặc account AWS gọi lẫn nhau."
            },
            {
              "label": "Cognito User Pools authorizer",
              "text": "Client gửi kèm <b>JWT nhận được sau khi đăng nhập <a href=\"#cognito\">Cognito</a></b> (dịch vụ quản lý đăng nhập người dùng), API Gateway kiểm tra token đó. Thường dùng cho người dùng của ứng dụng web/mobile."
            },
            {
              "label": "Lambda authorizer",
              "text": "Một <b>Lambda của bạn</b> tự kiểm tra token hoặc header rồi trả về quyết định cho phép hay từ chối. Thường dùng khi đã có hệ thống đăng nhập riêng, hoặc cần logic phân quyền đặc biệt."
            },
            {
              "label": "JWT authorizer",
              "text": "API Gateway <b>tự kiểm tra JWT</b> (issuer, audience, scope) từ IdP (identity provider, hệ thống đăng nhập) chuẩn OIDC/OAuth2 bất kỳ: Cognito, Auth0, Okta. Không cần viết code. <b>Chỉ có ở HTTP API</b>.",
              "list": [
                "Thường dùng với IdP bên thứ ba khi không muốn viết Lambda authorizer.",
                "WebSocket API không có loại này: WebSocket API chỉ xác thực lúc $connect (thời điểm mở kết nối), bằng Lambda authorizer hoặc IAM."
              ]
            },
            {
              "type": "table",
              "label": "So sánh các cách xác thực",
              "columns": ["Cách", "Cách hoạt động", "Thường dùng cho"],
              "rows": [
                ["IAM", "Client ký request bằng credential AWS.", "Dịch vụ hoặc account AWS gọi lẫn nhau."],
                ["Cognito User Pools", "Client gửi JWT nhận được sau khi đăng nhập Cognito.", "Người dùng của ứng dụng web/mobile."],
                ["Lambda authorizer", "Lambda của bạn tự kiểm tra token hoặc header.", "Đã có hệ thống đăng nhập riêng, hoặc logic phân quyền đặc biệt."],
                ["JWT authorizer (chỉ HTTP API)", "API Gateway tự kiểm tra JWT (issuer, audience, scope) từ IdP OIDC/OAuth2 bất kỳ: Cognito, Auth0, Okta. Không cần viết code.", "IdP bên thứ ba, không muốn viết Lambda authorizer. WebSocket API không có loại này (chỉ xác thực lúc $connect bằng Lambda authorizer hoặc IAM)."]
              ]
            }
          ]
        },
        {
          "label": "Resource policy",
          "text": "Một <b>JSON policy gắn vào API</b>, cho phép hoặc chặn request theo nơi xuất phát.",
          "list": [
            "Điều kiện dùng được: source IP/CIDR (aws:SourceIp), VPC hoặc VPC endpoint (aws:SourceVpce), hoặc account.",
            "Private API chỉ gọi được qua Interface VPC Endpoint, và thường kèm resource policy giới hạn aws:SourceVpce."
          ]
        }
      ]
    },
    {
      "title": "Giới hạn request và caching",
      "items": [
        {
          "label": "Throttling",
          "text": "Cơ chế <b>giới hạn số request mỗi giây</b> mà API nhận, để bảo vệ backend khỏi quá tải. Request vượt mức bị trả lỗi <b>429</b> (Too Many Requests). Throttling <b>từ chối bớt</b> request chứ không tăng năng lực xử lý."
        },
        {
          "label": "Usage plan và API key",
          "text": "Hai tính năng đi cùng nhau để đặt giới hạn riêng cho từng khách hàng dùng API.",
          "children": [
            {
              "label": "API key",
              "text": "Một <b>chuỗi ký tự cấp cho từng khách hàng</b>, gửi kèm trong request để API Gateway biết request đến từ khách hàng nào. API key chỉ để nhận diện khách hàng, <b>không phải cơ chế xác thực</b>."
            },
            {
              "label": "Usage plan",
              "text": "Một <b>gói sử dụng</b> gắn với các API key, quy định <b>giới hạn tốc độ</b> (số request mỗi giây) và <b>hạn mức</b> (tổng số request trong một khoảng thời gian) riêng cho từng khách hàng."
            }
          ]
        },
        {
          "label": "Caching",
          "text": "Tính năng <b>lưu lại response của backend</b> trong một khoảng thời gian (TTL, time to live), để request lặp lại được trả ngay mà không gọi backend.",
          "list": [
            "Bật theo từng <b>stage</b>.",
            "TTL mặc định 300 giây, tối đa <b>3600 giây</b>; TTL = 0 là tắt cache.",
            "Có phí theo dung lượng cache.",
            "ALB và Lambda không có tính năng cache response có sẵn."
          ]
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
