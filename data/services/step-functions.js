// Step Functions — AWS Step Functions. Schema: xem data/README.md
SAA.add("service", {
  "id": "step-functions",
  "name": "Step Functions",
  "fullName": "AWS Step Functions",
  "priority": 1,
  "summary": "Dịch vụ serverless điều phối workflow (quy trình gồm nhiều bước): bạn mô tả các bước và thứ tự của chúng thành một state machine, Step Functions lần lượt gọi các dịch vụ AWS, theo dõi trạng thái, rẽ nhánh và xử lý lỗi thay cho code tự viết.",
  "sections": [
    {
      "title": "Workflow và state machine",
      "items": [
        {
          "label": "Workflow",
          "text": "Một <b>quy trình gồm nhiều bước</b> phải chạy theo trình tự nhất định, ví dụ xử lý đơn hàng: kiểm tra kho → thanh toán → giao hàng. Mỗi bước thường do một dịch vụ riêng thực hiện (một Lambda function, một job...).",
          "children": [
            {
              "label": "Orchestration",
              "text": "Việc <b>điều phối</b>: một thành phần trung tâm quyết định bước nào chạy khi nào, truyền kết quả của bước trước cho bước sau, và xử lý khi một bước lỗi. Step Functions là dịch vụ orchestration của AWS, làm việc trên nhiều dịch vụ AWS."
            }
          ]
        },
        {
          "label": "State machine",
          "text": "Bản <b>định nghĩa workflow</b> trong Step Functions: một tập các state (bước) và đường chuyển giữa chúng. Step Functions chạy state machine, ghi nhớ workflow đang ở bước nào và dữ liệu đang có.",
          "children": [
            {
              "label": "Amazon States Language",
              "text": "<b>Ngôn ngữ dạng JSON</b> dùng để viết định nghĩa state machine."
            },
            {
              "label": "State",
              "text": "<b>Một bước</b> trong state machine. Các loại state cho phép workflow gọi một dịch vụ để làm việc (Task), <b>rẽ nhánh logic</b> theo điều kiện (Choice), <b>chạy song song</b> nhiều nhánh (Parallel) và <b>chờ</b> một khoảng thời gian (Wait)."
            },
            {
              "label": "Retry và Catch",
              "text": "Cấu hình <b>xử lý lỗi</b> khai báo ngay trong state: <b>Retry</b> tự chạy lại bước bị lỗi; <b>Catch</b> bắt lỗi và chuyển workflow sang một bước xử lý khác."
            },
            {
              "label": "State transition",
              "text": "<b>Một lần chuyển</b> từ state này sang state kế tiếp. Đây là đơn vị tính giá của Standard workflow."
            }
          ]
        },
        {
          "label": "Step Functions và EventBridge Scheduler",
          "text": "Step Functions dành cho workflow <b>nhiều bước</b> có trạng thái, nhánh, retry. EventBridge Scheduler chỉ <b>khởi chạy một job theo lịch</b>. Job đơn lẻ chạy theo lịch thuộc về EventBridge Scheduler; dùng Wait state của Step Functions để hẹn giờ cho việc đó là thừa."
        }
      ]
    },
    {
      "title": "Loại workflow",
      "items": [
        {
          "label": "Mức đảm bảo thực thi",
          "text": "Cam kết về việc mỗi bước của workflow được chạy bao nhiêu lần.",
          "children": [
            {
              "label": "Exactly-once",
              "text": "Mỗi bước chạy <b>đúng một lần</b>, không lặp (trừ khi bạn cấu hình retry)."
            },
            {
              "label": "At-least-once",
              "text": "Mỗi bước chạy <b>ít nhất một lần</b>, có thể chạy lặp."
            },
            {
              "label": "At-most-once",
              "text": "Mỗi bước chạy <b>nhiều nhất một lần</b>: không lặp, nhưng lỗi thì không tự chạy lại."
            },
            {
              "label": "Idempotent",
              "text": "Tính chất của một thao tác mà <b>chạy lại vẫn ra cùng kết quả</b>, không gây tác dụng phụ thêm. Workflow at-least-once đòi hỏi các bước phải idempotent."
            }
          ]
        },
        {
          "label": "Standard và Express",
          "text": "Hai loại workflow của Step Functions. Phải chọn loại khi tạo state machine, sau đó <b>không đổi được</b>.",
          "children": [
            {
              "label": "Standard workflow",
              "text": "Loại workflow cho <b>quy trình dài và không được chạy lặp</b>: chạy tối đa <b>1 năm</b>, thực thi <b>exactly-once</b>, tính giá theo số state transition. Hỗ trợ chờ callback và chờ người duyệt."
            },
            {
              "label": "Express workflow",
              "text": "Loại workflow cho <b>khối lượng rất lớn và ngắn</b>: chạy tối đa <b>5 phút</b>, tính giá theo số lần chạy, thời gian chạy và bộ nhớ. Bản <b>bất đồng bộ</b> (asynchronous: bên gọi không chờ kết quả) là at-least-once; bản <b>đồng bộ</b> (synchronous: bên gọi chờ kết quả trả về) là at-most-once. Không hỗ trợ chờ callback."
            },
            {
              "type": "table",
              "label": "So sánh Standard và Express",
              "note": "Phải chọn khi tạo, sau đó không đổi được.",
              "columns": ["Tiêu chí", "Standard", "Express"],
              "rows": [
                ["Thời gian chạy tối đa", "1 năm", "5 phút"],
                ["Đảm bảo thực thi", "<b>Exactly-once</b>: mỗi bước chạy đúng một lần (trừ khi bạn cấu hình retry).", "<b>At-least-once</b> (bất đồng bộ): có thể chạy lặp, nên các bước phải idempotent, tức là chạy lại vẫn ra cùng kết quả. Bản đồng bộ là at-most-once."],
                ["Cách tính giá", "Theo số lần chuyển bước (state transition).", "Theo số lần chạy, thời gian chạy và bộ nhớ."],
                ["Chờ callback / người duyệt", "Có", "Không"],
                ["Thiết kế cho", "Quy trình dài, không được chạy lặp: thanh toán, xử lý đơn hàng, phê duyệt.", "Khối lượng rất lớn và ngắn: dữ liệu IoT, xử lý stream, backend API."]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Tích hợp dịch vụ",
      "items": [
        {
          "label": "Service integration",
          "text": "Khả năng để một state của workflow <b>gọi thẳng một dịch vụ AWS</b> mà không cần viết Lambda trung gian.",
          "children": [
            {
              "label": "Optimized integration",
              "text": "Các tích hợp được Step Functions <b>hỗ trợ riêng</b> cho từng dịch vụ: gọi trực tiếp Lambda, <b>AWS Batch</b>, ECS/Fargate, Glue, SNS/SQS, DynamoDB."
            },
            {
              "label": "Pattern .sync",
              "text": "Kiểu tích hợp mà workflow <b>chờ job chạy xong</b> rồi mới sang bước tiếp, dùng với job của AWS Batch hoặc ECS. Không có .sync thì workflow chỉ gửi yêu cầu chạy job rồi đi tiếp ngay."
            },
            {
              "label": "Callback với task token",
              "text": "Kiểu tích hợp mà workflow <b>dừng lại và phát ra một task token</b> (mã định danh của bước đang chờ), rồi chờ hệ thống bên ngoài gửi token đó trở lại mới chạy tiếp. Đây là cách làm bước <b>chờ người duyệt</b>: khi người duyệt đồng ý, hệ thống gửi token trở lại. Chỉ có ở Standard workflow."
            }
          ]
        },
        {
          "label": "AWS Batch trong workflow",
          "text": "<b>AWS Batch</b> là dịch vụ chạy batch job (job xử lý theo lô, nặng hoặc dài), tự cấp phát và scale compute trên EC2, Spot hoặc Fargate. Trong workflow, AWS Batch chạy các job nặng hoặc dài, còn Step Functions điều phối bước, retry và trạng thái.",
          "list": [
            "Lambda giới hạn <b>15 phút</b> mỗi lần chạy; job vượt mức đó chạy bằng AWS Batch.",
            "Output của job lưu ở S3.",
            "Ít vận hành hơn tự quản lý EKS node hoặc Auto Scaling Group + EBS."
          ]
        }
      ]
    }
  ],
  "tips": [
    {"q": "Điều phối nhiều Lambda theo thứ tự, có xử lý lỗi", "a": "<b>Step Functions</b>."},
    {
      "q": "Workflow dưới 5 phút, số lượng rất lớn, chạy lặp không sao",
      "a": "<b>Express workflow</b>."
    },
    {"q": "Workflow thanh toán không được chạy trùng", "a": "<b>Standard workflow</b>."},
    {
      "q": "Quy trình cần bước phê duyệt thủ công",
      "a": "<b>Step Functions Standard</b> (task token)."
    },
    {
      "q": "Job nặng/dài (ảnh, video, file lớn), tự scale, không quản lý server, cần điều phối bước",
      "a": "<b>AWS Batch + Step Functions + S3</b>. Loại EKS self-managed node, ASG + EBS, Lambda."
    },
    {
      "q": "Chỉ lên lịch một job định kỳ đơn lẻ",
      "a": "<b>EventBridge Scheduler</b>. Loại Step Functions Wait state."
    }
  ],
  "compare": []
});
