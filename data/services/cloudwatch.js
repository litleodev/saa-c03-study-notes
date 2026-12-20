// CloudWatch — Amazon CloudWatch. Schema: xem data/README.md
SAA.add("service", {
  "id": "cloudwatch",
  "name": "CloudWatch",
  "fullName": "Amazon CloudWatch",
  "priority": 3,
  "summary": "Dịch vụ giám sát của AWS: thu thập metric (số đo theo thời gian) và log từ tài nguyên AWS, ứng dụng và máy chủ on-premises, rồi cảnh báo bằng alarm khi số đo vượt ngưỡng và hiển thị trên dashboard.",
  "sections": [
    {
      "title": "Metrics",
      "items": [
        {
          "label": "Metric",
          "text": "Một <b>chuỗi số đo theo thời gian</b> của một đại lượng cần theo dõi, ví dụ % CPU của một EC2 instance đo mỗi phút. Mỗi điểm dữ liệu gồm một giá trị và thời điểm đo.",
          "list": [
            "Hầu hết dịch vụ AWS tự gửi metric của mình lên CloudWatch mà không cần cấu hình gì.",
            "Metric là dữ liệu đầu vào của alarm, dashboard và Auto Scaling."
          ],
          "children": [
            {
              "label": "Namespace",
              "text": "<b>Vùng chứa</b> tách các nhóm metric với nhau để không lẫn tên. Mỗi dịch vụ AWS có một namespace riêng dạng AWS/tên-dịch-vụ, ví dụ AWS/EC2, AWS/RDS; metric tự đẩy lên thì nằm trong namespace do bạn đặt."
            },
            {
              "label": "Dimension",
              "text": "Một <b>cặp tên/giá trị</b> gắn vào metric để chỉ rõ metric đó thuộc về tài nguyên nào, ví dụ InstanceId = i-0abc. Cùng tên metric CPUUtilization nhưng khác dimension là các metric khác nhau."
            },
            {
              "label": "Custom metric",
              "text": "Metric <b>do ứng dụng hoặc script của bạn tự đẩy lên</b> CloudWatch (qua API PutMetricData hoặc CloudWatch Agent), dùng cho những số đo mà AWS không tự thu thập được, ví dụ số đơn hàng mỗi phút."
            }
          ]
        },
        {
          "label": "Tần suất metric của EC2",
          "text": "Khoảng thời gian giữa hai lần EC2 gửi metric lên CloudWatch, có hai mức.",
          "children": [
            {
              "label": "Basic monitoring",
              "text": "Mức mặc định: EC2 gửi metric mỗi <b>5 phút</b>."
            },
            {
              "label": "Detailed Monitoring",
              "text": "Mức phải bật thêm: EC2 gửi metric mỗi <b>1 phút</b>."
            }
          ]
        },
        {
          "label": "CloudWatch Agent",
          "text": "<b>Phần mềm cài bên trong máy</b> (EC2 hoặc máy chủ on-premises) để thu thập số đo và log từ bên trong hệ điều hành rồi gửi lên CloudWatch. Bản hiện nay gọi là unified agent vì gửi được cả metric lẫn log.",
          "list": [
            "<b>RAM và dung lượng ổ đĩa không có sẵn</b> trong metric của EC2, vì AWS chỉ quan sát instance từ bên ngoài (CPU, network, disk I/O) chứ không nhìn vào trong hệ điều hành. Muốn có hai số đo này phải cài CloudWatch Agent.",
            "Agent còn gửi <b>log file</b> từ EC2 hoặc on-premises lên CloudWatch Logs.",
            "Log được đẩy lên <b>liên tục</b>, nên vẫn còn trên CloudWatch Logs sau khi instance bị terminate (ví dụ khi Auto Scaling group scale in). Log chỉ nằm trên đĩa local thì mất theo instance."
          ]
        }
      ]
    },
    {
      "title": "Alarms",
      "items": [
        {
          "label": "Alarm",
          "text": "Một <b>quy tắc theo dõi một metric</b>: so giá trị metric với ngưỡng bạn đặt trong một khoảng thời gian, và thực hiện hành động khi kết quả thay đổi. Ví dụ: CPU trung bình trên 80% trong 5 phút thì gửi thông báo.",
          "children": [
            {
              "label": "Trạng thái của alarm",
              "text": "Alarm luôn ở một trong ba trạng thái: <b>OK</b> (metric trong ngưỡng), <b>ALARM</b> (metric vượt ngưỡng) và <b>INSUFFICIENT_DATA</b> (chưa đủ dữ liệu để kết luận). Hành động được kích hoạt khi alarm chuyển trạng thái."
            },
            {
              "label": "Alarm action",
              "text": "Hành động alarm tự thực hiện khi chuyển trạng thái. Có ba nhóm.",
              "list": [
                "Gửi thông báo tới một <b>SNS topic</b> (từ đó ra email, SMS, Lambda...).",
                "Kích hoạt <b>Auto Scaling</b> (chạy scaling policy để thêm hoặc bớt instance).",
                "<b>Hành động EC2</b> lên chính instance đang được theo dõi: stop, terminate, reboot, recover."
              ]
            },
            {
              "label": "EC2 action: Reboot và Recover",
              "text": "Hai hành động <b>có sẵn của CloudWatch alarm</b> để tự xử lý instance lỗi, không cần dựng EventBridge hay SNS → Lambda gọi EC2 API.",
              "list": [
                "<b>Reboot</b>: khởi động lại instance, dùng khi lỗi nằm ở hệ điều hành hoặc ứng dụng (instance status check lỗi).",
                "<b>Recover</b>: chuyển instance sang phần cứng khác của AWS và giữ nguyên instance ID, IP private, Elastic IP; dùng khi lỗi nằm ở hạ tầng bên dưới (system status check lỗi)."
              ]
            },
            {
              "label": "Billing alarm",
              "text": "Alarm đặt trên metric <b>EstimatedCharges</b> (chi phí ước tính của account), gửi thông báo qua SNS khi chi phí vượt một con số. Metric này chỉ có ở Region <b>us-east-1</b>. Các công cụ ngân sách khác xem ở <a href=\"#cost\">Tối ưu chi phí</a>."
            }
          ]
        }
      ]
    },
    {
      "title": "Logs",
      "items": [
        {
          "label": "CloudWatch Logs",
          "text": "Phần của CloudWatch dùng để <b>thu thập và lưu trữ log tập trung</b> từ dịch vụ AWS, ứng dụng và máy chủ, để tìm kiếm, truy vấn và cảnh báo trên nội dung log.",
          "children": [
            {
              "label": "Log group và log stream",
              "text": "Hai cấp tổ chức log. <b>Log stream</b> là chuỗi dòng log từ một nguồn (ví dụ một instance, một container); <b>log group</b> là nhóm các log stream cùng loại (ví dụ log của một ứng dụng), nơi đặt thời hạn lưu giữ và quyền truy cập."
            },
            {
              "label": "Metric filter",
              "text": "Bộ lọc gắn trên log group, <b>đếm các dòng log khớp một mẫu</b> (ví dụ chữ ERROR) và biến con số đó thành một metric. Nhờ vậy đặt được alarm trên nội dung log."
            },
            {
              "label": "Logs Insights",
              "text": "Công cụ <b>truy vấn log</b> bằng ngôn ngữ query riêng, dùng để tìm kiếm và thống kê trên log đã lưu trong CloudWatch Logs."
            },
            {
              "label": "Subscription filter",
              "text": "Bộ lọc gắn trên log group, <b>stream các dòng log khớp mẫu tới đích khác theo thời gian thực</b> (Kinesis Data Streams, Data Firehose, Lambda) để xử lý tiếp."
            },
            {
              "label": "Export sang S3",
              "text": "Thao tác <b>xuất log đã lưu</b> từ một log group sang S3 để lưu trữ lâu dài hoặc phân tích. Đây là thao tác theo lô, không phải real-time."
            }
          ]
        }
      ]
    },
    {
      "title": "Dashboard và giám sát ứng dụng",
      "items": [
        {
          "label": "Dashboard",
          "text": "Một <b>trang hiển thị tùy biến</b> trong console CloudWatch, gom biểu đồ của nhiều metric và trạng thái alarm vào một màn hình để theo dõi hệ thống."
        },
        {
          "label": "Insights",
          "text": "Nhóm tính năng thu thập sẵn metric và log chi tiết cho một loại tài nguyên cụ thể, không phải tự cấu hình từng metric.",
          "children": [
            {
              "label": "Container Insights",
              "text": "Thu thập metric và log của <b>ứng dụng container</b> (ECS, EKS) ở mức cluster, service, task/pod."
            },
            {
              "label": "Lambda Insights",
              "text": "Thu thập metric mức hệ thống của <b>Lambda function</b> (CPU, memory, network...) để chẩn đoán hiệu năng."
            }
          ]
        },
        {
          "label": "Synthetics canary",
          "text": "Một <b>script chạy theo lịch, giả lập thao tác của người dùng</b> để kiểm tra endpoint (website, API) có hoạt động và phản hồi đúng không, kể cả khi không có người dùng thật nào truy cập."
        }
      ]
    }
  ],
  "tips": [
    {"q": "Giám sát RAM/dung lượng đĩa của EC2", "a": "<b>CloudWatch Agent</b>."},
    {"q": "Gửi email khi CPU vượt 80%", "a": "<b>CloudWatch Alarm + SNS</b>."},
    {
      "q": "EC2 lỗi phần cứng (system status check), một instance, rẻ, chấp nhận vài phút downtime",
      "a": "<b>CloudWatch alarm + Recover action</b>. Loại EventBridge “recover” (EventBridge không có target recover EC2), Trusted Advisor (chỉ khuyến nghị, không khắc phục EC2)."
    },
    {
      "q": "App/OS treo (instance status check lỗi)",
      "a": "<b>CloudWatch alarm + Reboot action</b>. Loại EventBridge/SNS → Lambda gọi API reboot."
    },
    {
      "q": "ASG scale in/out liên tục, mất log của instance đã terminate",
      "a": "<b>CloudWatch Agent đẩy log lên CloudWatch Logs</b>. Loại tắt Terminate của ASG (suspend process Terminate thì mất khả năng scale in), snapshot trước khi terminate (rườm rà)."
    }
  ],
  "compare": [
    {
      "name": "CloudTrail",
      "diff": "Ghi lại ai đã gọi API nào; CloudWatch theo dõi hiệu năng và log."
    }
  ]
});
