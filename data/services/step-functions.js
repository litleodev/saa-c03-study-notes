// Step Functions — AWS Step Functions. Schema: xem data/README.md
SAA.add("service", {
  "id": "step-functions",
  "name": "Step Functions",
  "fullName": "AWS Step Functions",
  "priority": 1,
  "summary": "Điều phối workflow nhiều bước (state machine) trên nhiều dịch vụ AWS.",
  "sections": [
    {
      "title": "Workflow và loại workflow",
      "items": [
        {
          "label": "Định nghĩa workflow",
          "text": "bằng Amazon States Language; hỗ trợ nhánh logic, chạy song song, retry, catch lỗi, chờ."
        },
        {
          "type": "table",
          "label": "Loại workflow",
          "note": "Phải chọn khi tạo, sau đó không đổi được.",
          "columns": ["Tiêu chí", "Standard", "Express"],
          "rows": [
            ["Thời gian chạy tối đa", "1 năm", "5 phút"],
            ["Đảm bảo thực thi", "<b>Exactly-once</b>: mỗi bước chạy đúng một lần (trừ khi bạn cấu hình retry).", "<b>At-least-once</b> (bất đồng bộ): có thể chạy lặp, nên các bước phải idempotent, tức là chạy lại vẫn ra cùng kết quả. Bản đồng bộ là at-most-once."],
            ["Cách tính giá", "Theo số lần chuyển bước (state transition).", "Theo số lần chạy, thời gian chạy và bộ nhớ."],
            ["Chờ callback / người duyệt", "Có", "Không"],
            ["Dùng khi", "Quy trình dài, không được chạy lặp: thanh toán, xử lý đơn hàng, phê duyệt.", "Khối lượng rất lớn và ngắn: dữ liệu IoT, xử lý stream, backend API."]
          ]
        },
        {
          "label": "Chờ người duyệt",
          "text": "workflow dừng và phát ra một <b>task token</b>; khi người duyệt đồng ý, hệ thống gửi token trở lại để chạy tiếp. Chỉ có ở Standard."
        }
      ]
    },
    {
      "title": "Tích hợp dịch vụ và phạm vi dùng",
      "items": [
        {
          "label": "Optimized integration",
          "text": "gọi trực tiếp Lambda, <b>AWS Batch</b>, ECS/Fargate, Glue, SNS/SQS, DynamoDB; pattern <b>.sync</b> chờ job Batch/ECS chạy xong mới sang bước tiếp."
        },
        {
          "label": "Job nặng/dài",
          "text": "vượt giới hạn 15 phút của Lambda thì chạy bằng <b>AWS Batch</b> (tự cấp phát và scale compute trên EC2, Spot hoặc Fargate), Step Functions điều phối bước, retry, trạng thái, output lưu S3. Ít vận hành hơn tự quản lý EKS node hoặc ASG + EBS."
        },
        {
          "label": "Step Functions vs EventBridge Scheduler",
          "text": "Step Functions dành cho workflow nhiều bước có trạng thái, nhánh, retry. Chỉ cần chạy một job theo lịch thì dùng EventBridge Scheduler; dùng Wait state của Step Functions để hẹn giờ là thừa."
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
