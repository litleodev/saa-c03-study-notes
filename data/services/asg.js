// Auto Scaling Group — Amazon EC2 Auto Scaling. Schema: xem data/README.md
SAA.add("service", {
  "id": "asg",
  "name": "Auto Scaling Group",
  "fullName": "Amazon EC2 Auto Scaling",
  "priority": 3,
  "summary": "Dịch vụ quản lý một nhóm EC2 instance: tự thêm, bớt instance theo tải và tự thay instance hỏng để nhóm luôn đủ số lượng mong muốn. Thường đặt sau ELB (bộ cân bằng tải) để ứng dụng vừa co giãn vừa có tính sẵn sàng cao.",
  "sections": [
    {
      "title": "Auto Scaling Group và cấu hình",
      "items": [
        {
          "label": "Auto Scaling Group (ASG)",
          "text": "Một <b>nhóm EC2 instance được quản lý như một khối</b>: ASG tự launch (tạo) và terminate (xóa) instance để số instance trong nhóm luôn bằng con số mong muốn, và thay instance nào bị đánh giá là hỏng.",
          "list": [
            "ASG cần biết ba thứ: tạo instance theo khuôn mẫu nào (launch template), đặt ở những subnet/AZ nào, và được chạy bao nhiêu instance (capacity).",
            "<b>ASG không có Security Group riêng</b>: Security Group khai báo trong launch template và gắn vào từng instance."
          ]
        },
        {
          "label": "Capacity",
          "text": "Số instance của ASG, được quy định bằng ba con số: min, desired và max.",
          "children": [
            {
              "label": "Min",
              "text": "Số instance <b>tối thiểu</b>: ASG không giảm xuống dưới mức này. Ví dụ min 2: đêm vắng khách vẫn còn ít nhất 2 instance."
            },
            {
              "label": "Desired",
              "text": "Số instance ASG <b>đang cố duy trì</b>. Chính sách scaling hoạt động bằng cách thay đổi con số này. Ví dụ desired 4: 1 instance hỏng, còn 3, thì ASG tự tạo thêm 1 để về lại 4."
            },
            {
              "label": "Max",
              "text": "Số instance <b>tối đa</b>, dùng để chặn chi phí tăng quá mức. Ví dụ max 10: tải cao đến đâu cũng không vượt quá 10 instance."
            }
          ]
        },
        {
          "label": "Launch Template",
          "text": "<b>Khuôn mẫu để tạo instance</b>: AMI, instance type, Security Group, IAM Role, User Data. ASG dùng nó mỗi khi launch một instance mới. Launch Template có quản lý phiên bản.",
          "children": [
            {
              "label": "Launch Configuration",
              "text": "Khuôn mẫu <b>đời cũ</b>, đã được Launch Template thay thế."
            },
            {
              "label": "Mixed instances policy",
              "text": "Cấu hình cho phép ASG <b>kết hợp On-Demand và Spot</b> trong cùng một group."
            }
          ]
        },
        {
          "label": "Phạm vi AZ và Region",
          "text": "ASG launch instance vào các subnet bạn chỉ định, và nên trải trên <b>nhiều AZ</b> để chịu được sự cố một AZ.",
          "list": [
            "ASG (cũng như ALB) chỉ trải nhiều AZ <b>trong một Region</b>, không span nhiều Region.",
            "Hệ thống đa Region thì mỗi Region có một bộ ASG + ALB riêng."
          ]
        }
      ]
    },
    {
      "title": "Chính sách scaling",
      "items": [
        {
          "label": "Scaling",
          "text": "Việc <b>thay đổi năng lực xử lý</b> của hệ thống cho khớp với tải. ASG làm việc này bằng cách thay đổi số instance.",
          "children": [
            {
              "label": "Scale out và scale in",
              "text": "<b>Scale out</b> là thêm instance khi tải tăng; <b>scale in</b> là bớt instance khi tải giảm."
            },
            {
              "label": "Scale ngang và scale dọc",
              "text": "<b>Scale ngang</b> (horizontal) là thêm hoặc bớt số máy; <b>scale dọc</b> (vertical) là tăng hoặc giảm CPU/RAM của một máy (hoặc một task).",
              "list": [
                "ASG scale ngang. Cách này đòi hỏi app <b>stateless</b> (không giữ trạng thái người dùng trên từng máy), thường đặt sau ALB; co giãn theo tải và dùng được Spot hoặc mixed instances.",
                "Scale dọc vẫn để lại một điểm nghẽn và một điểm lỗi duy nhất.",
                "Thêm một instance cố định (không qua ASG) thì không co giãn theo tải."
              ]
            }
          ]
        },
        {
          "label": "Dynamic scaling",
          "text": "Nhóm chính sách scaling <b>phản ứng theo tải thực tế</b>: dựa trên metric và alarm của CloudWatch (dịch vụ giám sát) để thay đổi desired capacity.",
          "children": [
            {
              "label": "Target Tracking",
              "text": "Chính sách <b>giữ một metric quanh mức mục tiêu</b>: bạn đặt mục tiêu (ví dụ CPU trung bình 50%), ASG tự thêm bớt instance để giữ mức đó. ASG tự tạo và quản lý CloudWatch alarm nên ít cấu hình nhất; là lựa chọn mặc định cho đa số trường hợp."
            },
            {
              "label": "Step Scaling",
              "text": "Chính sách <b>thêm bớt theo bậc</b>: khi alarm kích hoạt, số instance thêm bớt tùy mức vượt ngưỡng (ví dụ CPU 60–80% thêm 1, trên 80% thêm 3). Dùng khi cần phản ứng khác nhau theo từng mức tải. Vẫn phản ứng với alarm mới khi đang scale, không phải chờ cooldown như Simple Scaling."
            },
            {
              "label": "Simple Scaling",
              "text": "Chính sách kiểu cũ: alarm kích hoạt <b>một hành động cố định</b> (ví dụ thêm 1 instance), rồi phải chờ hết cooldown mới làm tiếp. Chỉ có một mức phản ứng nên chậm khi tải tăng nhanh; AWS khuyên dùng Target Tracking hoặc Step Scaling thay thế."
            },
            {
              "label": "Cooldown",
              "text": "<b>Khoảng chờ sau một lần scale</b> (mặc định 300 giây) để instance mới kịp nhận tải, tránh scale liên tục. Áp dụng cho Simple Scaling."
            },
            {
              "label": "Instance warmup",
              "text": "Khoảng thời gian một instance mới cần để sẵn sàng nhận tải. Target Tracking và Step Scaling dùng instance warmup với mục đích tương tự cooldown."
            }
          ]
        },
        {
          "label": "Scheduled scaling",
          "text": "Chính sách <b>đổi min/desired/max theo giờ định sẵn</b>. Dùng khi biết chính xác thời điểm tải tăng (9 giờ sáng, ngày sale). Không nhìn tải thực tế, nên thường kết hợp với Target Tracking."
        },
        {
          "label": "Predictive scaling",
          "text": "Chính sách dùng <b>ML học từ lịch sử tải</b> để dự báo và tăng instance <b>trước khi tải đến</b>.",
          "list": [
            "Thiết kế cho tải lặp theo chu kỳ ngày/tuần và ứng dụng khởi động lâu.",
            "Tự tìm ra chu kỳ, còn Scheduled thì bạn phải tự đặt giờ.",
            "Thường dùng kèm Target Tracking: Predictive tăng trước theo dự báo, Target Tracking xử lý spike (tải tăng vọt) bất ngờ. Step Scaling và Simple Scaling chỉ phản ứng sau khi tải đã tăng."
          ]
        },
        {
          "type": "table",
          "label": "So sánh các chính sách scaling",
          "columns": ["Chính sách", "Cách hoạt động", "Thiết kế cho", "Lưu ý"],
          "rows": [
            ["Target Tracking", "Đặt mức mục tiêu cho một chỉ số (ví dụ CPU 50%), ASG tự thêm bớt để giữ mức đó.", "Lựa chọn mặc định cho đa số trường hợp.", "Tự tạo và quản lý CloudWatch alarm, ít cấu hình nhất."],
            ["Step Scaling", "Alarm kích hoạt, số instance thêm bớt tùy mức vượt ngưỡng (CPU 60–80% thêm 1, trên 80% thêm 3).", "Cần phản ứng khác nhau theo từng mức tải.", "Vẫn phản ứng với alarm mới khi đang scale, không phải chờ cooldown như Simple."],
            ["Simple Scaling", "Alarm kích hoạt một hành động cố định (ví dụ thêm 1), rồi chờ hết cooldown mới làm tiếp.", "Kiểu cũ, AWS khuyên dùng Target Tracking hoặc Step.", "Chỉ có một mức phản ứng, chậm khi tải tăng nhanh."],
            ["Scheduled", "Đổi min/desired/max theo giờ định sẵn.", "Biết chính xác thời điểm tải tăng (9h sáng, ngày sale).", "Không nhìn tải thực tế, nên thường kết hợp với Target Tracking."],
            ["Predictive", "Dùng ML học từ lịch sử tải, tăng instance trước khi tải đến.", "Tải lặp theo chu kỳ ngày/tuần và ứng dụng khởi động lâu.", "Tự tìm ra chu kỳ, còn Scheduled thì bạn phải tự đặt giờ. Thường dùng kèm Target Tracking."]
          ]
        },
        {
          "label": "Backlog per instance",
          "text": "Custom metric (metric tự định nghĩa) dùng để <b>scale theo SQS queue</b>: số message đang chờ trong queue chia cho số instance đang xử lý.",
          "list": [
            "Backlog per instance = ApproximateNumberOfMessagesVisible (số message đang chờ) / số instance InService.",
            "Dùng với Target Tracking; target = độ trễ chấp nhận được / thời gian xử lý 1 message (ví dụ 10 giây / 0,1 giây = 100 message mỗi instance).",
            "Target Tracking điều chỉnh liên tục theo metric này; Step Scaling chỉ thay đổi theo bậc cố định, Simple Scaling phải chờ cooldown, Scheduled không theo tải thực tế nên không xử lý được spike."
          ]
        },
        {
          "label": "AWS Auto Scaling (scaling plan)",
          "text": "Dịch vụ <b>cấu hình scaling tập trung cho nhiều loại tài nguyên</b> của một ứng dụng ở một chỗ: EC2 ASG, ECS service, DynamoDB table và index, Aurora Replica, Spot Fleet.",
          "list": [
            "Bạn chọn mục tiêu (ưu tiên availability, ưu tiên chi phí hoặc cân bằng), dịch vụ tự tạo chính sách Target Tracking cho từng tài nguyên.",
            "Khác EC2 Auto Scaling: EC2 Auto Scaling chỉ scale EC2 trong một ASG."
          ]
        }
      ]
    },
    {
      "title": "Health check và thay instance",
      "items": [
        {
          "label": "Health check",
          "text": "Việc ASG <b>kiểm tra định kỳ từng instance còn khỏe hay không</b>. Instance bị đánh dấu Unhealthy sẽ bị ASG thay bằng instance mới. Chọn loại health check nào là cấu hình của <b>ASG</b> (health check type).",
          "children": [
            {
              "label": "EC2 health check",
              "text": "Loại <b>mặc định</b>: dựa trên EC2 status check, tức chỉ biết máy còn chạy hay không, không biết ứng dụng có trả lời được hay không. Với type = EC2, ASG <b>bỏ qua kết quả của ELB</b>: ELB báo instance OutOfService nhưng ASG vẫn thấy Healthy và không thay."
            },
            {
              "label": "ELB health check",
              "text": "Loại health check dùng <b>kết quả kiểm tra của load balancer</b>: instance mà ELB đánh giá là lỗi cũng bị ASG coi là Unhealthy và thay. Nên bật (đổi health check type sang <b>ELB</b>) để instance được thay khi ứng dụng lỗi dù máy vẫn chạy.",
              "list": [
                "Bản thân ALB/ELB luôn dùng health check của chính nó (protocol, port, path khai báo ở target group), không cấu hình được để dùng EC2 status check."
              ]
            },
            {
              "label": "Custom health check",
              "text": "Health check <b>do bạn tự viết</b>: hệ thống của bạn gọi API <b>SetInstanceHealth</b> để đánh dấu một instance là Unhealthy, và ASG <b>vẫn terminate</b> instance đó như các loại health check khác."
            },
            {
              "label": "Health check grace period",
              "text": "Khoảng thời gian <b>sau khi instance vào trạng thái InService mà ASG chưa xét health</b>, để ứng dụng kịp khởi động. Instance lỗi trong khoảng này chưa bị thay; muốn thay sớm hơn thì chờ hết grace period hoặc giảm thời gian này."
            }
          ]
        },
        {
          "label": "Thay instance unhealthy",
          "text": "Khi một instance bị đánh dấu Unhealthy, ASG <b>terminate instance đó trước</b>, rồi một scaling activity khác <b>launch instance thay thế</b> để đủ lại desired. Instance lỗi không phục vụ được nên bị bỏ đi trước.",
          "list": [
            "Instance có status <b>Impaired</b>: ASG chờ vài phút cho instance tự hồi phục rồi mới thay. Thiếu dữ liệu status check trong CloudWatch cũng làm ASG chậm terminate. Đây không phải lỗi cấu hình.",
            "ASG terminate được cả Spot Instance."
          ]
        },
        {
          "label": "AZ Rebalancing",
          "text": "Việc ASG <b>cân lại số instance giữa các AZ</b> khi chúng bị lệch (do terminate thủ công, đổi danh sách AZ, hoặc một AZ phục hồi sau sự cố). ASG <b>launch instance mới ở AZ thiếu trước</b>, rồi mới <b>terminate instance ở AZ thừa</b>, để capacity không giảm trong lúc cân lại."
        },
        {
          "type": "table",
          "label": "So sánh thứ tự thay instance",
          "note": "Hai trường hợp có thứ tự ngược nhau: rebalance thì launch trước, unhealthy thì terminate trước.",
          "columns": ["Trường hợp", "Thứ tự", "Lý do"],
          "rows": [
            ["AZ Rebalancing", "<b>Launch</b> instance mới ở AZ thiếu trước, rồi mới <b>terminate</b> instance ở AZ thừa.", "Các AZ bị lệch số instance (terminate thủ công, đổi AZ, AZ phục hồi). Launch trước để không giảm capacity."],
            ["Instance unhealthy", "<b>Terminate</b> instance unhealthy trước, rồi một scaling activity khác <b>launch</b> instance thay thế.", "Instance lỗi không phục vụ được, ASG bỏ nó đi rồi tạo lại cho đủ desired."]
          ]
        }
      ]
    },
    {
      "title": "Scale in và bảo trì",
      "items": [
        {
          "label": "Termination policy",
          "text": "Quy tắc ASG dùng để <b>chọn instance nào bị terminate khi scale in</b>.",
          "children": [
            {
              "label": "Default termination policy",
              "text": "Quy tắc mặc định, xét lần lượt các bước sau cho tới khi chọn được một instance.",
              "list": [
                "Chọn AZ có nhiều instance nhất.",
                "Cân bằng theo allocation strategy On-Demand/Spot.",
                "Chọn instance dùng <b>launch configuration cũ nhất</b> (ưu tiên trước launch template cũ nhất).",
                "Chọn instance gần giờ tính tiền kế tiếp nhất.",
                "Chọn ngẫu nhiên."
              ]
            },
            {
              "label": "Instance scale-in protection",
              "text": "Thiết lập <b>bảo vệ instance khỏi bị chọn khi scale in</b>. Bật được cho cả ASG hoặc cho từng instance."
            }
          ]
        },
        {
          "label": "Standby",
          "text": "Trạng thái <b>tạm rút một instance khỏi phục vụ</b> mà không đưa nó ra khỏi ASG: instance InService được chuyển sang Standby, vẫn thuộc ASG nhưng không nhận traffic từ ELB và không bị health check thay thế. Xong việc thì exit Standby để quay lại InService. Dùng để patch, cập nhật hoặc troubleshoot <b>một instance</b> cụ thể."
        },
        {
          "label": "Suspend processes",
          "text": "Tính năng <b>tạm dừng từng process (hoạt động) của ASG</b>, tác động lên cả group.",
          "list": [
            "Các process: Launch, Terminate, HealthCheck, <b>ReplaceUnhealthy</b>, AZRebalance, AlarmNotification, ScheduledActions, AddToLoadBalancer...",
            "Suspend <b>ReplaceUnhealthy</b> thì ASG không thay instance unhealthy trong lúc bảo trì. Resume lại thì instance còn unhealthy sẽ bị thay.",
            "Suspend <b>ScheduledActions</b> chỉ dừng scheduled scaling, không ngăn việc thay instance."
          ]
        },
        {
          "type": "table",
          "label": "So sánh Standby và suspend processes",
          "columns": ["Tiêu chí", "Standby", "Suspend processes"],
          "rows": [
            ["Tác động lên", "Từng instance", "Cả group"],
            ["Cách hoạt động", "Đưa instance InService sang Standby. Instance vẫn thuộc ASG nhưng không nhận traffic từ ELB và không bị health check thay thế. Xong thì exit Standby để quay lại InService.", "Tạm dừng từng process của ASG: Launch, Terminate, HealthCheck, <b>ReplaceUnhealthy</b>, AZRebalance, AlarmNotification, ScheduledActions, AddToLoadBalancer..."],
            ["Dùng để", "Patch, cập nhật hoặc troubleshoot <b>một instance</b> cụ thể.", "Không cho ASG thay instance trong lúc bảo trì: suspend <b>ReplaceUnhealthy</b>."],
            ["Lưu ý", "Instance ở Standby không phục vụ traffic.", "Resume lại thì instance còn unhealthy sẽ bị thay. Suspend <b>ScheduledActions</b> chỉ dừng scheduled scaling, không ngăn việc thay instance."]
          ]
        }
      ]
    },
    {
      "title": "High availability và chi phí",
      "items": [
        {
          "label": "High availability với ASG",
          "text": "High availability (HA, tính sẵn sàng cao) nghĩa là hệ thống vẫn phục vụ được khi một thành phần hỏng. Với ASG, HA cần ít nhất <b>2 instance ở 2 AZ khác nhau</b>.",
          "list": [
            "Min = 1 thì không HA: instance hoặc AZ hỏng là gián đoạn cho tới khi ASG tạo lại instance.",
            "Phần min chạy liên tục, nên là phần hợp với Reserved Instances hoặc Savings Plans (hai hình thức cam kết dài hạn để giảm giá, xem <a href=\"#ec2\">EC2</a>)."
          ]
        },
        {
          "label": "Capacity dự phòng khi mất một AZ",
          "text": "Số instance phải chạy dư ra để khi mất hẳn một AZ, các AZ còn lại vẫn đủ số instance tối thiểu.",
          "list": [
            "Cần tối thiểu M instance, trải trên N AZ, thì mỗi AZ cần ceil(M/(N−1)) instance; tổng là ceil(M/(N−1)) × N.",
            "Trải 2 AZ thì min = 2 × số instance tối thiểu (mỗi AZ phải tự gánh đủ).",
            "Ví dụ M = 4: 2 AZ × 4 = 8 instance; <b>3 AZ × 2 = 6 instance</b> (rẻ hơn). Càng nhiều AZ thì phần dư thừa càng ít."
          ]
        },
        {
          "label": "ASG một instance (min = max = desired = 1)",
          "text": "Cách dùng ASG chỉ để <b>tự phục hồi</b>, không để co giãn: ASG trải nhiều AZ với min = max = desired = 1. Instance hoặc AZ hỏng thì ASG launch instance mới ở AZ còn lại. Hợp với app monolith chỉ chạy được trên 1 instance.",
          "list": [
            "Không cần ALB: tốn phí load balancer chỉ để trỏ tới 1 instance.",
            "Desired = 2 không áp dụng được, vì app không chạy phân tán trên nhiều instance.",
            "Địa chỉ cố định: gắn lại <b>Elastic IP</b> cho instance mới bằng User Data (xem <a href=\"#ec2\">EC2</a>, mục Elastic IP)."
          ]
        }
      ]
    }
  ],
  "tips": [
    {
      "text": "Chọn chính sách scaling: hỏi trước tải có biết trước không. Biết giờ cụ thể → <b>Scheduled</b>; có chu kỳ lặp lại → <b>Predictive</b>; còn lại → <b>Target Tracking</b>."
    },
    {
      "q": "Tải tăng vào giờ cố định biết trước (9h sáng mỗi ngày)",
      "a": "<b>Scheduled Scaling</b>."
    },
    {"q": "Đơn giản nhất, giữ CPU quanh một mức", "a": "<b>Target Tracking</b>."},
    {
      "q": "Tải lặp theo chu kỳ, instance khởi động lâu nên scale không kịp",
      "a": "<b>Predictive Scaling</b>."
    },
    {
      "q": "Tải có chu kỳ biết trước <b>và</b> có spike bất ngờ",
      "a": "<b>Predictive Scaling + Target Tracking</b>. Loại Step, Simple, Scheduled + chỉnh tay."
    },
    {
      "q": "Scale theo số message trong SQS",
      "a": "<b>Target Tracking</b> với metric <b>backlog per instance</b>. Loại Simple, Step, Scheduled."
    },
    {
      "q": "Instance còn chạy nhưng ứng dụng lỗi mà không bị thay",
      "a": "bật <b>ELB health check</b> cho ASG."
    },
    {
      "q": "Đáp án “cấu hình ALB dùng EC2 health check”",
      "a": "sai. ALB đã loại instance mà ASG không thay → đổi health check type của ASG sang <b>ELB</b>."
    },
    {
      "q": "AZ Rebalancing",
      "a": "<b>launch trước, terminate sau</b>. Thay instance unhealthy → <b>terminate trước, launch sau</b>."
    },
    {
      "q": "Instance unhealthy mà ASG chưa terminate",
      "a": "<b>grace period</b> chưa hết, instance đang <b>Impaired</b>, hoặc health check type vẫn là <b>EC2</b>. Tăng min capacity chỉ launch thêm instance mới, không giữ instance lỗi."
    },
    {
      "q": "Đáp án “ASG không terminate Spot” hoặc “custom health check (SetInstanceHealth) không làm ASG terminate”",
      "a": "sai."
    },
    {
      "q": "Scale in với default termination policy",
      "a": "<b>AZ đông nhất</b> trước, rồi instance có <b>launch configuration cũ nhất</b>."
    },
    {
      "q": "Patch một instance trong ASG mà không muốn bị thay",
      "a": "<b>Standby</b> hoặc suspend <b>ReplaceUnhealthy</b>. Loại suspend ScheduledActions."
    },
    {
      "q": "ASG + ELB trải nhiều AZ, cần HA với chi phí thấp nhất",
      "a": "<b>min = 2</b>. Phần min chạy liên tục → <b>Reserved Instances/Savings Plans</b>."
    },
    {
      "q": "HA rẻ nhất, mất 1 AZ vẫn đủ M instance",
      "a": "tính <b>ceil(M/(N−1)) × N</b> cho từng số AZ, chọn tổng nhỏ nhất."
    },
    {
      "q": "Ứng dụng critical cần tối thiểu N instance mọi lúc",
      "a": "<b>min = 2N trải 2 AZ</b>."
    },
    {"q": "Đáp án ASG hoặc ALB trải nhiều Region", "a": "sai."},
    {
      "q": "App monolith chỉ chạy được trên 1 server, phải tự phục hồi khi mất AZ, rẻ nhất",
      "a": "<b>ASG 2 AZ, min = max = desired = 1</b> + <b>Elastic IP</b> gắn lại bằng User Data + IAM role. Loại ALB, desired = 2, Spot Fleet."
    },
    {
      "q": "App stateless 1 EC2, spike gây lỗi 5xx, cần rẻ",
      "a": "AMI → launch template → <b>ASG (Spot hoặc mixed) + ALB</b>. Loại tăng CPU/RAM một task Fargate, thêm 1 instance On-Demand cố định."
    }
  ],
  "compare": [
    {
      "name": "ELB",
      "diff": "ELB phân phối traffic; ASG điều chỉnh số lượng instance. Hai dịch vụ thường đi cùng nhau."
    }
  ]
});
