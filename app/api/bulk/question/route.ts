import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbUtils";
import Question, { TQuestion } from "@/models/Question";
import { questionKeyProblem } from "@/lib/answerKey";

export const POST = async (request: NextRequest) => {
  try {
    const { questions } = await request.json();

    if (!questions || questions?.length <= 0) {
      return NextResponse.json(
        {
          status: "error",
          error: "All fields are required.",
        },
        { status: 500 }
      );
    }

    // The upload screen stops these first; this keeps any other caller from
    // saving an MCQ answer marking can't read (every student marked wrong).
    const bad = (questions as TQuestion[])
      .map((q, i) => ({ n: i + 1, problem: questionKeyProblem(q) }))
      .filter((x) => x.problem);
    if (bad.length) {
      const list = bad.slice(0, 10).map((x) => `Q${x.n}`).join(", ");
      return NextResponse.json(
        {
          status: "error",
          error: `Nothing was saved. ${bad.length === 1 ? "This answer doesn't" : "These answers don't"} start with an option, like (a): ${list}${bad.length > 10 ? ` and ${bad.length - 10} more` : ""}. ${bad[0].problem}`,
        },
        { status: 400 }
      );
    }

    await dbConnect();

    await Question.insertMany(questions);

    return NextResponse.json({ status: "success" }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { status: "error", error: err.message ?? "Something went wrong" },
      { status: 500 }
    );
  }
};

export const PATCH = async (request: NextRequest) => {
  try {
    const { questions } = await request.json();

    if (!questions || questions?.length <= 0) {
      return NextResponse.json(
        {
          status: "error",
          error: "All fields are required.",
        },
        { status: 500 }
      );
    }

    await dbConnect();
    const questionsIds = questions.map((q:TQuestion) => q._id);
    await Question.deleteMany({ _id: { $in: questionsIds } });

    return NextResponse.json({ status: "success" }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { status: "error", error: err.message ?? "Something went wrong" },
      { status: 500 }
    );
  }
};
