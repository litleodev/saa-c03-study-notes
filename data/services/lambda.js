// Lambda — AWS Lambda. Schema: xem data/README.md
SAA.add("service", {
  "id": "lambda",
  "name": "Lambda",
  "fullName": "AWS Lambda",
  "priority": 3,
  "summary": "Dịch vụ serverless (không cần tạo hay quản lý server) chạy code của bạn dưới dạng function mỗi khi có sự kiện xảy ra. AWS tự cấp phát và scale môi trường chạy; bạn trả tiền theo số request và thời gian chạy.",
  "sections": [
    {
      "title": "Function, trigger và đóng gói",
      "items": [
        {
          "label": "Lambda function",
          "text": "Một <b>đoạn code</b> (hàm xử lý) bạn đưa lên Lambda, kèm cấu hình về runtime (môi trường ngôn ngữ như Python, Node.js, Java), memory và timeout. Mỗi lần được gọi, function nhận một sự kiện đầu vào, xử lý rồi kết thúc.",
          "list": [
            "Không có server nào để bạn tạo, patch hay scale: Lambda tự tạo môi trường chạy khi có request và tự tăng số môi trường khi request tăng.",
            "Tính tiền theo <b>số request</b> và <b>thời gian chạy</b>; không có request thì không tốn tiền chạy."
          ],
          "children": [
            {
              "label": "Execution environment",
              "text": "<b>Môi trường chạy</b> tách biệt mà Lambda tạo ra để chạy function: gồm runtime, code của bạn và phần memory, ổ tạm đã cấu hình. Mỗi môi trường xử lý <b>một request tại một thời điểm</b>; xử lý xong, nó được giữ lại một lúc để dùng cho request sau, rồi bị thu hồi khi không còn cần."
            },
            {
              "label": "Timeout",
              "text": "Thời gian tối đa một lần chạy của function được phép kéo dài; quá thời gian này Lambda dừng lần chạy đó.",
              "list": [
                "Giới hạn cao nhất là <b>15 phút</b>.",
                "Không nên đặt timeout dư quá nhiều: đo thời gian chạy thực tế rồi đặt giá trị phù hợp."
              ]
            },
            {
              "label": "Memory",
              "text": "Lượng RAM cấp cho function, cấu hình từ <b>128 MB đến 10 GB</b>. CPU không cấu hình riêng mà <b>tăng theo memory</b>: cấp memory càng nhiều thì function được càng nhiều CPU."
            }
          ]
        },
        {
          "label": "Trigger",
          "text": "Nguồn sự kiện <b>kích hoạt function chạy</b>: khi sự kiện xảy ra ở nguồn đó, Lambda gọi function và truyền thông tin sự kiện vào.",
          "list": [
            "Các nguồn thường gặp: S3, DynamoDB Streams, SQS, SNS, EventBridge, API Gateway, Kinesis..."
          ]
        },
        {
          "label": "Deployment package",
          "text": "Gói chứa code của function và các thư viện đi kèm mà bạn đưa lên Lambda. Có hai dạng đóng gói: file zip hoặc container image.",
          "children": [
            {
              "label": "File zip",
              "text": "Dạng đóng gói nén code và thư viện vào một file .zip. Tổng dung lượng code cộng với các layer tối đa <b>250 MB</b> khi giải nén."
            },
            {
              "label": "Container image",
              "text": "Dạng đóng gói function thành một image theo chuẩn Docker, kích thước tối đa <b>10 GB</b>. Lambda deploy được function từ container image, không chỉ từ file zip."
            },
            {
              "label": "Lambda layer",
              "text": "Một gói <b>thư viện hoặc code dùng chung</b>, đóng gói riêng rồi gắn vào nhiều function, để không phải chép lại thư viện vào deployment package của từng function.",
              "list": [
                "Tổng code + layer tối đa <b>250 MB</b> khi giải nén; mỗi function gắn tối đa <b>5 layer</b>.",
                "Một phiên bản layer sau khi publish thì <b>không đổi được</b>; muốn sửa phải publish phiên bản mới.",
                "Layer chứa code và thư viện, <b>không</b> phải nơi để chia sẻ dữ liệu giữa các function."
              ]
            }
          ]
        },
        {
          "label": "Serverless Application Repository (SAR)",
          "text": "Kho <b>ứng dụng serverless đóng gói sẵn</b> (dạng template AWS SAM, framework mô tả ứng dụng serverless) để tìm và deploy vào account của bạn, hoặc publish ứng dụng của bạn để chia sẻ cho account khác hay công khai.",
          "list": [
            "Ứng dụng được deploy qua CloudFormation; bạn trả phí cho tài nguyên được tạo (Lambda, API Gateway...), SAR không tính phí riêng.",
            "Khác Lambda layer: layer chia sẻ thư viện giữa các function, còn SAR chia sẻ cả một ứng dụng gồm nhiều tài nguyên."
          ]
        },
        {
          "label": "Ephemeral storage (/tmp)",
          "text": "Vùng <b>ổ đĩa tạm</b> của mỗi execution environment, nằm ở thư mục /tmp, để function ghi file trong lúc xử lý.",
          "list": [
            "Mặc định <b>512 MB</b>, cấu hình được tới <b>10 GB</b>.",
            "Dữ liệu chỉ là tạm thời, <b>không persistent</b> (không được lưu bền): mất khi execution environment bị thu hồi.",
            "Dữ liệu cần lưu bền phải đặt ở dịch vụ lưu trữ bên ngoài như S3, EFS hoặc DynamoDB."
          ]
        }
      ]
    },
    {
      "title": "Concurrency và cold start",
      "items": [
        {
          "label": "Cold start",
          "text": "<b>Độ trễ thêm vào</b> khi Lambda phải tạo một execution environment mới (tải code, khởi tạo runtime) trước khi xử lý request.",
          "list": [
            "Xảy ra khi lâu không có request, hoặc khi số request đồng thời tăng và các môi trường sẵn có đều đang bận.",
            "Request rơi vào môi trường đã có sẵn thì không bị độ trễ này."
          ]
        },
        {
          "label": "Concurrency",
          "text": "<b>Số request mà function đang xử lý cùng một lúc</b>, cũng chính là số execution environment đang bận tại thời điểm đó.",
          "list": [
            "Lambda scale bằng cách tăng concurrency: thêm request đồng thời thì tạo thêm môi trường chạy.",
            "Vượt giới hạn concurrency thì request bị <b>throttle</b> (bị từ chối vì quá hạn mức, lỗi <b>429</b>)."
          ],
          "children": [
            {
              "label": "Hạn mức concurrency của account",
              "text": "Giới hạn tổng concurrency của <b>mọi function trong account tại một Region</b>, mặc định <b>1.000</b> và xin tăng được. Khi không đặt gì thêm, mọi function dùng chung hạn mức này, nên một function tăng đột biến có thể chiếm hết phần của các function khác. Kiểu dùng chung này đủ cho tải bình thường và account có ít function."
            },
            {
              "label": "Reserved Concurrency",
              "text": "Một phần hạn mức của account được <b>cắt riêng cho một function</b>. Phần này vừa là <b>mức đảm bảo</b> (function khác không lấy được), vừa là <b>mức trần</b> (function không vượt quá được).",
              "list": [
                "Thường dùng cho function quan trọng phải luôn có chỗ chạy, hoặc để giới hạn một function không làm quá tải database phía sau và không chiếm hết concurrency của function khác.",
                "<b>Miễn phí</b>.",
                "<b>Không</b> giúp giảm cold start, vì không khởi tạo sẵn môi trường nào."
              ]
            },
            {
              "label": "Provisioned Concurrency",
              "text": "Một số execution environment được <b>khởi tạo sẵn</b> và luôn sẵn sàng nhận request, nên request rơi vào các môi trường này <b>không bị cold start</b>.",
              "list": [
                "Thường dùng cho API cần độ trễ thấp và ổn định.",
                "<b>Có phí</b> kể cả khi không có request."
              ]
            },
            {
              "type": "table",
              "label": "So sánh các kiểu concurrency",
              "columns": ["Tiêu chí", "Không đặt gì (dùng chung hạn mức account)", "Reserved Concurrency", "Provisioned Concurrency"],
              "rows": [
                ["Cách hoạt động", "Mọi function trong account dùng chung một hạn mức mỗi Region (mặc định 1.000, xin tăng được)", "Cắt riêng một phần hạn mức cho một function; vừa là mức đảm bảo, vừa là mức trần", "Khởi tạo sẵn một số môi trường chạy, luôn sẵn sàng nhận request"],
                ["Thường dùng cho", "Tải bình thường, ít function", "Function quan trọng phải luôn có chỗ chạy; hoặc giới hạn để không làm quá tải database", "API cần độ trễ thấp và ổn định"],
                ["Phí", "Không có phí riêng", "Miễn phí", "Có phí kể cả khi không có request"],
                ["Cold start", "Có thể xảy ra", "<b>Không</b> giảm cold start", "<b>Tránh được</b> cold start"],
                ["Điểm cần nhớ", "Một function tăng đột biến có thể chiếm hết phần của function khác", "Function không vượt quá được mức đã đặt", "Trả tiền cho các môi trường luôn bật sẵn"]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Lambda và VPC",
      "items": [
        {
          "label": "Kết nối mạng mặc định",
          "text": "Khi chưa cấu hình gì, function chạy trong mạng do Lambda quản lý, <b>không nằm trong VPC của bạn</b>. Function đi ra được internet và gọi được các public AWS API (endpoint công khai của các dịch vụ AWS), nhưng không tới được tài nguyên private trong VPC của bạn."
        },
        {
          "label": "Lambda trong VPC",
          "text": "Cấu hình gắn function vào <b>VPC của bạn</b>: bạn chọn subnet và Security Group, Lambda tạo ENI (card mạng ảo) trong các subnet đó để function dùng IP private. Mục đích là để function truy cập được tài nguyên private như RDS, ElastiCache; chỉ nên gắn khi cần điều này.",
          "list": [
            "Sau khi gắn vào VPC, function <b>không còn tự ra được internet</b>, vì nó chỉ có IP private.",
            "Muốn ra internet: route của subnet chứa function phải đi qua <b>NAT Gateway</b> đặt ở public subnet.",
            "Muốn gọi dịch vụ AWS mà không qua internet: dùng <b>VPC Endpoint</b>. Xem <a href=\"#vpc\">VPC</a>."
          ]
        },
        {
          "label": "RDS Proxy",
          "text": "Proxy đứng giữa ứng dụng và database, giữ sẵn một nhóm kết nối (connection pool) cho nhiều client dùng chung. Chi tiết ở <a href=\"#rds\">RDS</a>.",
          "list": [
            "Mỗi execution environment của Lambda tự mở kết nối riêng tới database, nên khi concurrency tăng cao, số kết nối có thể vượt quá mức database chịu được.",
            "Function kết nối tới RDS Proxy thay vì kết nối thẳng vào database, nhờ đó tránh mở quá nhiều kết nối."
          ]
        },
        {
          "label": "Mount EFS",
          "text": "Khả năng gắn một file system <b>EFS</b> (dịch vụ lưu file dùng chung qua mạng) vào function như một thư mục, để function đọc và ghi file bền vững.",
          "list": [
            "Function phải <b>chạy trong VPC</b> và mount qua <b>EFS Access Point</b> (điểm truy cập vào file system, quy định thư mục gốc và danh tính user khi truy cập).",
            "Phù hợp với file lớn hoặc dữ liệu dùng chung giữa nhiều function, là những thứ /tmp và layer không đáp ứng được.",
            "EFS ở <b>account khác</b> vẫn mount được: thêm EFS file system policy cho phép account của function, và nối mạng giữa hai bên bằng VPC peering hoặc shared VPC."
          ]
        }
      ]
    },
    {
      "title": "Giám sát và chạy code tại edge",
      "items": [
        {
          "label": "Metric của Lambda trên CloudWatch",
          "text": "Các số đo mà Lambda tự gửi sang CloudWatch (dịch vụ giám sát của AWS) cho mỗi function.",
          "list": [
            "<b>Invocations</b>: số lần function được gọi.",
            "<b>ConcurrentExecutions</b>: số execution environment đang xử lý request cùng lúc.",
            "Lambda scale rất nhanh nên chi phí dễ tăng vọt; nên đặt <b>CloudWatch Alarm</b> trên ConcurrentExecutions hoặc Invocations để được báo khi tăng bất thường."
          ]
        },
        {
          "label": "Chạy code tại edge",
          "text": "Chạy code ngay tại các điểm của CloudFront gần người dùng, để xử lý request và response trước khi tới origin. Có hai lựa chọn; bảng so sánh đầy đủ nằm ở trang <a href=\"#cloudfront\">CloudFront</a>.",
          "children": [
            {
              "label": "CloudFront Functions",
              "text": "Function rất nhẹ chạy tại edge của CloudFront, dành cho xử lý đơn giản như sửa header, redirect."
            },
            {
              "label": "Lambda@Edge",
              "text": "Lambda function được CloudFront gọi tại edge, dành cho xử lý nặng hơn hoặc cần gọi dịch vụ khác."
            }
          ]
        }
      ]
    }
  ],
  "tips": [
    {
      "q": "Đề có “serverless”, “ít vận hành nhất”",
      "a": "thường là <b>Lambda + API Gateway + DynamoDB</b>."
    },
    {
      "q": "API mới/microservice, request ngắn, tự scale, ít vận hành nhất",
      "a": "<b>Lambda + API Gateway</b>. Loại App Runner, Spot."
    },
    {
      "q": "Job chạy lâu hơn 15 phút",
      "a": "không dùng Lambda; chọn <b>ECS/Fargate, Batch hoặc EC2</b>."
    },
    {
      "text": "Chỉ chọn Fargate thay Lambda khi đề nói đã có container, job dài hơn 15 phút hoặc cần runtime tùy biến."
    },
    {
      "q": "File vừa upload lên S3 cần xử lý ngay (tạo thumbnail...)",
      "a": "<b>S3 Event Notification + Lambda</b>."
    },
    {
      "q": "Script ngắn chạy theo lịch",
      "a": "<b>EventBridge schedule + Lambda</b>. Loại Glue job."
    },
    {"q": "Đáp án “Lambda không deploy được bằng container image”", "a": "sai."},
    {"q": "Cần lưu dữ liệu bền", "a": "không dùng <b>/tmp</b> của Lambda."},
    {
      "q": "API dùng Lambda chậm ở những request đầu (cold start)",
      "a": "<b>Provisioned Concurrency</b>."
    },
    {
      "q": "Giới hạn một Lambda để không chiếm hết concurrency của function khác",
      "a": "<b>Reserved Concurrency</b>."
    },
    {"q": "Lambda trong VPC cần ra internet", "a": "<b>NAT Gateway</b>."},
    {"q": "Nhiều Lambda mở quá nhiều kết nối tới RDS", "a": "<b>RDS Proxy</b>."},
    {
      "q": "Lambda đọc dữ liệu lớn trên EFS ở account khác, ít vận hành",
      "a": "mount qua <b>EFS Access Point</b> + EFS file system policy + VPC peering. Loại DataSync sang S3, Lambda layer."
    },
    {
      "q": "Nhiều Lambda function dùng chung thư viện hoặc code",
      "a": "<b>Lambda Layer</b>. Layer không dùng để chia sẻ dữ liệu."
    }
  ],
  "compare": [
    {
      "name": "Fargate",
      "diff": "Container serverless, không giới hạn 15 phút, phù hợp service chạy lâu dài. Nhưng phải build image, quản lý Dockerfile và cấu hình scaling, nên vận hành nhiều hơn Lambda."
    },
    {
      "name": "Step Functions",
      "diff": "Điều phối nhiều Lambda thành workflow nhiều bước, có retry và nhánh logic."
    }
  ]
});
